#nullable enable
using System.Collections.Concurrent;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace BackEnd.services;

public class LessonGenerationCoordinator : ILessonGenerationCoordinator
{
    private readonly ConcurrentDictionary<int, Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>>> _inFlight = new();
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly CancellationToken _applicationStopping;
    private readonly ILogger<LessonGenerationCoordinator> _logger;

    public LessonGenerationCoordinator(
        IServiceScopeFactory scopeFactory,
        IHostApplicationLifetime appLifetime,
        ILogger<LessonGenerationCoordinator> logger)
    {
        _scopeFactory = scopeFactory;
        _applicationStopping = appLifetime.ApplicationStopping;
        _logger = logger;
    }

    public async Task<ApiResponse<LessonContentResponseV1Dto>> ExecuteSingleFlightAsync(
        int lessonId,
        Func<IServiceProvider, CancellationToken, Task<ApiResponse<LessonContentResponseV1Dto>>> generationWork,
        CancellationToken callerCancellationToken = default)
    {
        Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>>? createdLazy = null;
        createdLazy = new Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>>(
            () => RunInIsolatedScopeAsync(lessonId, createdLazy!, generationWork),
            LazyThreadSafetyMode.ExecutionAndPublication);

        var activeLazy = _inFlight.GetOrAdd(lessonId, createdLazy);

        if (!ReferenceEquals(activeLazy, createdLazy))
        {
            _logger.LogInformation(
                "[LessonSingleFlight] Reaproveitando geração já em andamento | lessonId={LessonId}",
                lessonId);
        }

        Task<ApiResponse<LessonContentResponseV1Dto>> sharedTask;
        try
        {
            sharedTask = activeLazy.Value;
        }
        catch
        {
            _inFlight.TryRemove(new KeyValuePair<int, Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>>>(lessonId, activeLazy));
            throw;
        }

        return await sharedTask.WaitAsync(callerCancellationToken);
    }

    private async Task<ApiResponse<LessonContentResponseV1Dto>> RunInIsolatedScopeAsync(
        int lessonId,
        Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>> ownerLazy,
        Func<IServiceProvider, CancellationToken, Task<ApiResponse<LessonContentResponseV1Dto>>> generationWork)
    {
        try
        {
            await using var scope = _scopeFactory.CreateAsyncScope();
            return await generationWork(scope.ServiceProvider, _applicationStopping);
        }
        finally
        {
            _inFlight.TryRemove(new KeyValuePair<int, Lazy<Task<ApiResponse<LessonContentResponseV1Dto>>>>(lessonId, ownerLazy));
        }
    }
}
