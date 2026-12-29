#nullable enable

namespace BackEnd.interfaces;

public sealed record LessonGenerationJob(int LessonId, int UserId);

public interface ILessonPrefetchQueue
{
    bool TryEnqueue(int lessonId, int userId);

    IAsyncEnumerable<LessonGenerationJob> DequeueAllAsync(CancellationToken cancellationToken);

    void MarkCompleted(int lessonId);
}
