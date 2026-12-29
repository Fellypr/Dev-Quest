#nullable enable
using BackEnd.DTOs.v1;

namespace BackEnd.interfaces;

public interface ILessonContentService
{
    Task<ApiResponse<LessonContentResponseV1Dto>> GetOrGenerateLessonContentAsync(
        int lessonId,
        int userId,
        bool forceRegenerate = false,
        CancellationToken cancellationToken = default);

    Task<ApiResponse<LessonContentResponseV1Dto>> PrefetchLessonContentAsync(
        int lessonId,
        int userId,
        CancellationToken cancellationToken = default);
}
