#nullable enable
using System.Collections.Concurrent;
using System.Threading.Channels;
using BackEnd.Configuration;
using BackEnd.interfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BackEnd.services;

public class LessonPrefetchQueue : ILessonPrefetchQueue
{
    private readonly Channel<LessonGenerationJob> _channel;
    private readonly ConcurrentDictionary<int, byte> _trackedLessons = new();
    private readonly LessonPrefetchSettings _settings;
    private readonly ILogger<LessonPrefetchQueue> _logger;

    public LessonPrefetchQueue(
        IOptions<LessonPrefetchSettings> settings,
        ILogger<LessonPrefetchQueue> logger)
    {
        _settings = settings.Value;
        _logger = logger;

        var options = new BoundedChannelOptions(_settings.QueueCapacity)
        {
            FullMode = BoundedChannelFullMode.DropWrite,
            SingleReader = true,
            SingleWriter = false
        };

        _channel = Channel.CreateBounded<LessonGenerationJob>(options);
    }

    public bool TryEnqueue(int lessonId, int userId)
    {
        if (!_settings.Enabled || lessonId <= 0 || userId <= 0)
        {
            return false;
        }

        if (!_trackedLessons.TryAdd(lessonId, 0))
        {
            return false;
        }

        var job = new LessonGenerationJob(lessonId, userId);
        if (_channel.Writer.TryWrite(job))
        {
            _logger.LogDebug("[LessonPrefetch] Aula enfileirada para pré-geração | lessonId={LessonId} | userId={UserId}", lessonId, userId);
            return true;
        }

        _trackedLessons.TryRemove(lessonId, out _);
        _logger.LogWarning("[LessonPrefetch] Fila cheia; pré-geração descartada (fallback sob demanda preservado) | lessonId={LessonId}", lessonId);
        return false;
    }

    public IAsyncEnumerable<LessonGenerationJob> DequeueAllAsync(CancellationToken cancellationToken)
    {
        return _channel.Reader.ReadAllAsync(cancellationToken);
    }

    public void MarkCompleted(int lessonId)
    {
        _trackedLessons.TryRemove(lessonId, out _);
    }
}
