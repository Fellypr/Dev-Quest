#nullable enable
using BackEnd.DTOs.v1;

namespace BackEnd.interfaces;

public interface ILessonGenerationCoordinator
{
    Task<ApiResponse<LessonContentResponseV1Dto>> ExecuteSingleFlightAsync(
        int lessonId,
        Func<IServiceProvider, CancellationToken, Task<ApiResponse<LessonContentResponseV1Dto>>> generationWork,
        CancellationToken callerCancellationToken = default);
}
