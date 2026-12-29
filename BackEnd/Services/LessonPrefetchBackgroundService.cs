#nullable enable
using System.Collections.Concurrent;
using BackEnd.Configuration;
using BackEnd.interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BackEnd.services;

public class LessonPrefetchBackgroundService : BackgroundService
{
    private readonly ILessonPrefetchQueue _queue;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly LessonPrefetchSettings _settings;
    private readonly ILogger<LessonPrefetchBackgroundService> _logger;
    private readonly SemaphoreSlim _cooldownGate = new(1, 1);
    private DateTimeOffset _nextAllowedAiCallUtc = DateTimeOffset.MinValue;

    public LessonPrefetchBackgroundService(
        ILessonPrefetchQueue queue,
        IServiceScopeFactory scopeFactory,
        IOptions<LessonPrefetchSettings> settings,
        ILogger<LessonPrefetchBackgroundService> logger)
    {
        _queue = queue;
        _scopeFactory = scopeFactory;
        _settings = settings.Value;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!_settings.Enabled)
        {
            _logger.LogInformation("[LessonPrefetch] Worker desabilitado via configuração.");
            return;
        }

        _logger.LogInformation(
            "[LessonPrefetch] Worker iniciado | maxConcurrentJobs={MaxConcurrentJobs} | initialLessons={InitialLessons} | lookahead={Lookahead} | delayBetweenJobs={DelayBetweenJobs}s",
            _settings.MaxConcurrentJobs,
            _settings.InitialLessonsCount,
            _settings.LookaheadCount,
            _settings.DelayBetweenJobsSeconds);

        using var semaphore = new SemaphoreSlim(_settings.MaxConcurrentJobs, _settings.MaxConcurrentJobs);
        var activeTasks = new ConcurrentDictionary<Task, byte>();

        try
        {
            await foreach (var job in _queue.DequeueAllAsync(stoppingToken))
            {
                await semaphore.WaitAsync(stoppingToken);

                var completion = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
                activeTasks.TryAdd(completion.Task, 0);

                _ = Task.Run(async () =>
                {
                    try
                    {
                        await ProcessJobWithRetryAsync(job, stoppingToken);
                    }
                    finally
                    {
                        _queue.MarkCompleted(job.LessonId);
                        semaphore.Release();
                        activeTasks.TryRemove(completion.Task, out _);
                        completion.TrySetResult();
                    }
                }, CancellationToken.None);
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            _logger.LogInformation("[LessonPrefetch] Encerramento gracioso solicitado.");
        }
        finally
        {
            if (!activeTasks.IsEmpty)
            {
                try
                {
                    await Task.WhenAll(activeTasks.Keys);
                }
                catch (Exception ex)
                {
                    _logger.LogDebug(ex, "[LessonPrefetch] Tarefas em andamento finalizadas durante o encerramento.");
                }
            }
        }
    }

    private async Task ProcessJobWithRetryAsync(LessonGenerationJob job, CancellationToken stoppingToken)
    {
        for (var attempt = 0; attempt <= _settings.MaxRetries; attempt++)
        {
            if (stoppingToken.IsCancellationRequested)
            {
                return;
            }

            try
            {
                await WaitForCooldownAsync(job.LessonId, stoppingToken);

                await using var scope = _scopeFactory.CreateAsyncScope();
                var lessonContentService = scope.ServiceProvider.GetRequiredService<ILessonContentService>();

                var response = await lessonContentService.PrefetchLessonContentAsync(
                    job.LessonId,
                    job.UserId,
                    stoppingToken);

                var fromCache = response.Dados?.FromCache ?? false;
                if (!fromCache)
                {
                    ScheduleNextAiCallCooldown();
                }

                if (response.Sucesso)
                {
                    _logger.LogInformation(
                        "[LessonPrefetch] Pré-geração concluída | lessonId={LessonId} | fromCache={FromCache}",
                        job.LessonId,
                        fromCache);
                    return;
                }

                var isTransient = IsTransientError(response.Mensagem);
                if (!isTransient || attempt >= _settings.MaxRetries)
                {
                    _logger.LogWarning(
                        "[LessonPrefetch] Pré-geração encerrada sem sucesso | lessonId={LessonId} | tentativa={Attempt}/{MaxAttempts} | motivo={Reason}",
                        job.LessonId,
                        attempt + 1,
                        _settings.MaxRetries + 1,
                        response.Mensagem);
                    return;
                }

                var delaySeconds = _settings.RetryDelaySeconds * (attempt + 1);
                _logger.LogWarning(
                    "[LessonPrefetch] Erro transitório; reagendando | lessonId={LessonId} | tentativa={Attempt}/{MaxAttempts} | aguardando={DelaySeconds}s",
                    job.LessonId,
                    attempt + 1,
                    _settings.MaxRetries + 1,
                    delaySeconds);

                await Task.Delay(TimeSpan.FromSeconds(delaySeconds), stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
            catch (Exception ex)
            {
                ScheduleNextAiCallCooldown();

                _logger.LogError(
                    ex,
                    "[LessonPrefetch] Erro inesperado ao pré-gerar aula | lessonId={LessonId} | tentativa={Attempt}",
                    job.LessonId,
                    attempt + 1);

                if (attempt >= _settings.MaxRetries)
                {
                    return;
                }

                await Task.Delay(TimeSpan.FromSeconds(_settings.RetryDelaySeconds * (attempt + 1)), stoppingToken);
            }
        }
    }

    private async Task WaitForCooldownAsync(int lessonId, CancellationToken stoppingToken)
    {
        if (_settings.DelayBetweenJobsSeconds <= 0)
        {
            return;
        }

        await _cooldownGate.WaitAsync(stoppingToken);
        try
        {
            var remaining = _nextAllowedAiCallUtc - DateTimeOffset.UtcNow;
            if (remaining > TimeSpan.Zero)
            {
                _logger.LogInformation(
                    "[LessonPrefetch] Aguardando cooldown de {RemainingSeconds}s antes da próxima chamada à IA | lessonId={LessonId}",
                    (int)Math.Ceiling(remaining.TotalSeconds),
                    lessonId);

                await Task.Delay(remaining, stoppingToken);
            }
        }
        finally
        {
            _cooldownGate.Release();
        }
    }

    private void ScheduleNextAiCallCooldown()
    {
        if (_settings.DelayBetweenJobsSeconds <= 0)
        {
            return;
        }

        _nextAllowedAiCallUtc = DateTimeOffset.UtcNow.AddSeconds(_settings.DelayBetweenJobsSeconds);
    }

    public override void Dispose()
    {
        _cooldownGate.Dispose();
        base.Dispose();
    }

    private static bool IsTransientError(string? message)
    {
        if (string.IsNullOrWhiteSpace(message))
        {
            return false;
        }

        return message.Contains("temporariamente", StringComparison.OrdinalIgnoreCase)
            || message.Contains("Tempo limite", StringComparison.OrdinalIgnoreCase)
            || message.Contains("Não foi possível conectar", StringComparison.OrdinalIgnoreCase)
            || message.Contains("falha temporária", StringComparison.OrdinalIgnoreCase);
    }
}
