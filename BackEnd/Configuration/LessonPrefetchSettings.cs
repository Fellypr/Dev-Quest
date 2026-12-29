#nullable enable

namespace BackEnd.Configuration;

public class LessonPrefetchSettings
{
    public const string SectionName = "LessonPrefetch";

    private int _initialLessonsCount = 1;
    private int _lookaheadCount = 1;
    private int _maxConcurrentJobs = 1;
    private int _queueCapacity = 200;
    private int _maxRetries = 1;
    private int _retryDelaySeconds = 5;
    private int _delayBetweenJobsSeconds = 60;

    public bool Enabled { get; set; } = true;

    public int InitialLessonsCount
    {
        get => _initialLessonsCount;
        set => _initialLessonsCount = value < 0 ? 0 : value;
    }

    public int LookaheadCount
    {
        get => _lookaheadCount;
        set => _lookaheadCount = value < 0 ? 0 : value;
    }

    public int MaxConcurrentJobs
    {
        get => _maxConcurrentJobs;
        set => _maxConcurrentJobs = value <= 0 ? 1 : value;
    }

    public int QueueCapacity
    {
        get => _queueCapacity;
        set => _queueCapacity = value <= 0 ? 50 : value;
    }

    public int MaxRetries
    {
        get => _maxRetries;
        set => _maxRetries = value < 0 ? 0 : value;
    }

    public int RetryDelaySeconds
    {
        get => _retryDelaySeconds;
        set => _retryDelaySeconds = value <= 0 ? 1 : value;
    }

    public int DelayBetweenJobsSeconds
    {
        get => _delayBetweenJobsSeconds;
        set => _delayBetweenJobsSeconds = value < 0 ? 0 : value;
    }
}
