#nullable enable
using BackEnd.Configuration;
using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Prompts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BackEnd.services;

public class LessonContentService : ILessonContentService
{
    private readonly AppDbContext _context;
    private readonly ILessonGenerationCoordinator _coordinator;
    private readonly ILessonPrefetchQueue _prefetchQueue;
    private readonly LessonPrefetchSettings _prefetchSettings;
    private readonly ILogger<LessonContentService> _logger;

    private sealed record LessonContextProjection(
        int IdLesson,
        int RoadmapTopicId,
        int RoadmapId,
        string? Subject,
        string? ExplanationOfTheSubject,
        string? GeneratedContent,
        string? TopicTitle,
        string? TopicChallenge,
        int OwnerUserId,
        string? Specialty,
        string? Stack,
        string? Language,
        string? ExperienceLevel);

    public LessonContentService(
        AppDbContext context,
        ILessonGenerationCoordinator coordinator,
        ILessonPrefetchQueue prefetchQueue,
        IOptions<LessonPrefetchSettings> prefetchSettings,
        ILogger<LessonContentService> logger)
    {
        _context = context;
        _coordinator = coordinator;
        _prefetchQueue = prefetchQueue;
        _prefetchSettings = prefetchSettings.Value;
        _logger = logger;
    }

    public Task<ApiResponse<LessonContentResponseV1Dto>> GetOrGenerateLessonContentAsync(
        int lessonId,
        int userId,
        bool forceRegenerate = false,
        CancellationToken cancellationToken = default)
    {
        return ResolveLessonContentAsync(
            lessonId,
            userId,
            forceRegenerate,
            triggerLookaheadPrefetch: true,
            cancellationToken);
    }

    public Task<ApiResponse<LessonContentResponseV1Dto>> PrefetchLessonContentAsync(
        int lessonId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        return ResolveLessonContentAsync(
            lessonId,
            userId,
            forceRegenerate: false,
            triggerLookaheadPrefetch: false,
            cancellationToken);
    }

    private async Task<ApiResponse<LessonContentResponseV1Dto>> ResolveLessonContentAsync(
        int lessonId,
        int userId,
        bool forceRegenerate,
        bool triggerLookaheadPrefetch,
        CancellationToken cancellationToken)
    {
        if (lessonId <= 0 || userId <= 0)
        {
            return ApiResponse<LessonContentResponseV1Dto>.Erro("Identificadores inválidos.");
        }

        // Consulta única projetada (sem SELECT * e sem rastreamento durante a chamada externa à IA)
        var lessonData = await _context.RoadmapLessons
            .AsNoTracking()
            .Where(l => l.IdLesson == lessonId)
            .Select(l => new LessonContextProjection(
                l.IdLesson,
                l.RoadmapTopicId,
                l.RoadmapTopics.RoadmapId,
                l.Subject,
                l.ExplanationOfTheSubject,
                l.GeneratedContent,
                l.RoadmapTopics.Title,
                l.RoadmapTopics.Challenge,
                l.RoadmapTopics.UserTechProfiles.IdUser,
                l.RoadmapTopics.UserTechProfiles.Specialty,
                l.RoadmapTopics.UserTechProfiles.Stack,
                l.RoadmapTopics.UserTechProfiles.Language,
                l.RoadmapTopics.UserTechProfiles.SpecialtyProgress != null
                    ? l.RoadmapTopics.UserTechProfiles.SpecialtyProgress.LevelTitle
                    : l.RoadmapTopics.UserTechProfiles.User.LevelTitle))
            .FirstOrDefaultAsync(cancellationToken);

        if (lessonData == null)
        {
            return ApiResponse<LessonContentResponseV1Dto>.Erro("Aula não encontrada.");
        }

        // Proteção contra BOLA/IDOR: validada ANTES de entrar no Single-Flight ou retornar cache
        if (lessonData.OwnerUserId != userId)
        {
            return ApiResponse<LessonContentResponseV1Dto>.Erro("Acesso negado: a aula não pertence ao usuário autenticado.");
        }

        // Cache-Aside: retorna imediatamente do banco se já existir conteúdo salvo
        if (!forceRegenerate && !string.IsNullOrWhiteSpace(lessonData.GeneratedContent))
        {
            if (triggerLookaheadPrefetch)
            {
                await EnqueueLookaheadLessonsAsync(
                    lessonData.RoadmapId,
                    lessonData.RoadmapTopicId,
                    lessonData.IdLesson,
                    userId,
                    cancellationToken);
            }

            return ApiResponse<LessonContentResponseV1Dto>.Ok(
                BuildResponseDto(lessonData, lessonData.GeneratedContent, fromCache: true),
                "Conteúdo da aula carregado com sucesso.");
        }

        ApiResponse<LessonContentResponseV1Dto> result;
        try
        {
            result = await _coordinator.ExecuteSingleFlightAsync(
                lessonId,
                (scopedServices, executionToken) => GenerateAndPersistInIsolatedScopeAsync(
                    scopedServices,
                    lessonData,
                    forceRegenerate,
                    executionToken),
                cancellationToken);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            return ApiResponse<LessonContentResponseV1Dto>.Erro("A requisição foi cancelada.");
        }

        if (result.Sucesso && triggerLookaheadPrefetch)
        {
            await EnqueueLookaheadLessonsAsync(
                lessonData.RoadmapId,
                lessonData.RoadmapTopicId,
                lessonData.IdLesson,
                userId,
                cancellationToken);
        }

        return result;
    }

    private async Task<ApiResponse<LessonContentResponseV1Dto>> GenerateAndPersistInIsolatedScopeAsync(
        IServiceProvider scopedServices,
        LessonContextProjection lessonData,
        bool forceRegenerate,
        CancellationToken executionToken)
    {
        var scopedContext = scopedServices.GetRequiredService<AppDbContext>();
        var aiRequestService = scopedServices.GetRequiredService<IAiRequestService>();

        // Revalidação rápida contra corrida imediatamente antes de chamar a IA
        if (!forceRegenerate)
        {
            var latestContent = await scopedContext.RoadmapLessons
                .AsNoTracking()
                .Where(l => l.IdLesson == lessonData.IdLesson)
                .Select(l => l.GeneratedContent)
                .FirstOrDefaultAsync(executionToken);

            if (!string.IsNullOrWhiteSpace(latestContent))
            {
                return ApiResponse<LessonContentResponseV1Dto>.Ok(
                    BuildResponseDto(lessonData, latestContent, fromCache: true),
                    "Conteúdo da aula carregado com sucesso.");
            }
        }

        var messages = LessonContentPrompt.CreateMessages(
            lessonData.Specialty ?? string.Empty,
            lessonData.Stack ?? string.Empty,
            lessonData.Language ?? string.Empty,
            string.IsNullOrWhiteSpace(lessonData.ExperienceLevel)
                ? GamificationService.NotInformedLevelTitle
                : lessonData.ExperienceLevel,
            lessonData.TopicTitle ?? string.Empty,
            lessonData.TopicChallenge ?? string.Empty,
            lessonData.Subject ?? string.Empty,
            lessonData.ExplanationOfTheSubject ?? string.Empty);

        var aiRequest = new AiCompletionRequestV1Dto(
            Model: string.Empty,
            Messages: messages,
            ResponseFormat: null,
            Reasoning: new AiReasoningV1Dto("low"));

        var aiResponse = await aiRequestService.RequestOpenRouterCompletion(aiRequest, executionToken);
        if (!aiResponse.Sucesso || string.IsNullOrWhiteSpace(aiResponse.Dados))
        {
            return ApiResponse<LessonContentResponseV1Dto>.Erro(
                aiResponse.Mensagem ?? "Falha ao gerar o conteúdo da aula com inteligência artificial.");
        }

        var markdownContent = aiResponse.Dados.Trim();
        if (string.IsNullOrWhiteSpace(markdownContent))
        {
            _logger.LogWarning(
                "[LessonContent] Conteúdo Markdown vazio retornado pela IA | lessonId={LessonId} | userId={UserId}",
                lessonData.IdLesson,
                lessonData.OwnerUserId);
            return ApiResponse<LessonContentResponseV1Dto>.Erro(
                "A inteligência artificial retornou um conteúdo de aula vazio.");
        }

        try
        {
            // Update direcionado apenas na coluna GeneratedContent via PK (sem carregar/rastrear entidade)
            var affectedRows = await scopedContext.RoadmapLessons
                .Where(l => l.IdLesson == lessonData.IdLesson)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(l => l.GeneratedContent, markdownContent),
                    executionToken);

            if (affectedRows == 0)
            {
                return ApiResponse<LessonContentResponseV1Dto>.Erro("Aula não encontrada.");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(
                ex,
                "[LessonContent] Erro ao persistir GeneratedContent | lessonId={LessonId} | userId={UserId}",
                lessonData.IdLesson,
                lessonData.OwnerUserId);
            return ApiResponse<LessonContentResponseV1Dto>.Erro(
                "Ocorreu um erro ao salvar o conteúdo da aula no banco de dados.");
        }

        return ApiResponse<LessonContentResponseV1Dto>.Ok(
            BuildResponseDto(lessonData, markdownContent, fromCache: false),
            "Conteúdo da aula gerado e salvo com sucesso.");
    }

    private async Task EnqueueLookaheadLessonsAsync(
        int roadmapId,
        int currentTopicId,
        int currentLessonId,
        int userId,
        CancellationToken cancellationToken)
    {
        if (!_prefetchSettings.Enabled || _prefetchSettings.LookaheadCount <= 0)
        {
            return;
        }

        try
        {
            // Query enxuta (somente IdLesson) para enfileirar as próximas aulas ainda sem conteúdo
            var nextLessonIds = await _context.RoadmapLessons
                .AsNoTracking()
                .Where(l =>
                    l.RoadmapTopics.RoadmapId == roadmapId &&
                    string.IsNullOrEmpty(l.GeneratedContent) &&
                    ((l.RoadmapTopicId == currentTopicId && l.IdLesson > currentLessonId) ||
                     l.RoadmapTopicId > currentTopicId))
                .OrderBy(l => l.RoadmapTopicId)
                .ThenBy(l => l.IdLesson)
                .Select(l => l.IdLesson)
                .Take(_prefetchSettings.LookaheadCount)
                .ToListAsync(cancellationToken);

            foreach (var nextLessonId in nextLessonIds)
            {
                _prefetchQueue.TryEnqueue(nextLessonId, userId);
            }
        }
        catch (OperationCanceledException)
        {
            // Não falha a resposta principal se o cliente cancelar durante o enfileiramento de prefetch
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "[LessonPrefetch] Falha não bloqueante ao enfileirar próximas aulas | roadmapId={RoadmapId} | currentLessonId={LessonId}",
                roadmapId,
                currentLessonId);
        }
    }

    private static LessonContentResponseV1Dto BuildResponseDto(
        LessonContextProjection lessonData,
        string generatedContent,
        bool fromCache)
    {
        return new LessonContentResponseV1Dto
        {
            IdLesson = lessonData.IdLesson,
            RoadmapTopicId = lessonData.RoadmapTopicId,
            Subject = lessonData.Subject ?? string.Empty,
            ExplanationOfTheSubject = lessonData.ExplanationOfTheSubject ?? string.Empty,
            GeneratedContent = generatedContent,
            FromCache = fromCache
        };
    }
}
