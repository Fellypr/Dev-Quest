#nullable enable
using System.Text.Json;
using BackEnd.Configuration;
using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Models;
using BackEnd.Prompts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BackEnd.services;

public class RoadmapService : IRoadmapService
{
    private readonly AppDbContext _context;
    private readonly IAiRequestService _aiRequestService;
    private readonly IGamificationService _gamificationService;
    private readonly ILogger<RoadmapService> _logger;
    private readonly ILessonPrefetchQueue? _lessonPrefetchQueue;
    private readonly LessonPrefetchSettings _prefetchSettings;

    public RoadmapService(
        AppDbContext context,
        IAiRequestService aiRequestService,
        IGamificationService gamificationService,
        ILogger<RoadmapService> logger,
        ILessonPrefetchQueue? lessonPrefetchQueue = null,
        IOptions<LessonPrefetchSettings>? prefetchSettings = null)
    {
        _context = context;
        _aiRequestService = aiRequestService;
        _gamificationService = gamificationService;
        _logger = logger;
        _lessonPrefetchQueue = lessonPrefetchQueue;
        _prefetchSettings = prefetchSettings?.Value ?? new LessonPrefetchSettings();
    }

    public async Task<ApiResponse<CreateRoadmapResponseV1Dto>> CreateRoadmapAsync(
        int userId,
        CreateRoadmapRequestV1Dto request,
        CancellationToken cancellationToken = default)
    {
        if (request == null)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Requisição inválida.");
        }

        if (string.IsNullOrWhiteSpace(request.Specialty) ||
            string.IsNullOrWhiteSpace(request.Stack) ||
            string.IsNullOrWhiteSpace(request.Language))
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Especialidade, stack e linguagem são campos obrigatórios.");
        }

        var userExists = await _context.AppUsers
            .AsNoTracking()
            .AnyAsync(u => u.Id == userId, cancellationToken);
        if (!userExists)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Usuário não encontrado.");
        }
        var trimmedSpecialty = request.Specialty.Trim();
        var trimmedStack = request.Stack.Trim();
        var trimmedLanguage = request.Language.Trim();
        var techKey = _gamificationService.NormalizeTechKey(trimmedStack, trimmedLanguage);

        var existingTechProgress = await _context.UserTechProgresses
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.UserId == userId && t.TechKey == techKey, cancellationToken);

        var needsInitialPlacement = IsTechProgressUninitialized(existingTechProgress);

        InitialLevelPlacementDto? initialPlacement = null;
        XpBudgetDto effectiveXpBudget;
        string effectiveExperienceLevel;
        int effectiveTotalXp;

        if (needsInitialPlacement)
        {
            initialPlacement = _gamificationService.ResolveInitialLevelPlacement(request.ExperienceLevel);
            if (initialPlacement == null)
            {
                var validInitialLevels = string.Join(", ", _gamificationService.ValidInitialExperienceLevels);
                return ApiResponse<CreateRoadmapResponseV1Dto>.Erro(
                    $"Nível de experiência inicial inválido ou não informado. Para o primeiro roadmap de {trimmedStack}, escolha um dos 4 níveis de entrada (Tier III): {validInitialLevels}.");
            }

            effectiveXpBudget = initialPlacement.XpBudget;
            effectiveExperienceLevel = initialPlacement.LevelTitle;
            effectiveTotalXp = initialPlacement.InitialXp;
        }
        else
        {
            // Calcula o nível real e o teto de XP permitido com base no saldo exclusivo deste framework/linguagem
            effectiveXpBudget = _gamificationService.CalculateRoadmapXpBudget(existingTechProgress!.TotalXp);
            effectiveExperienceLevel = effectiveXpBudget.LevelTitle;
            effectiveTotalXp = existingTechProgress.TotalXp;
        }

        var messages = RoadmapPrompt.CreateMessages(
            request.Specialty.Trim(),
            request.Stack.Trim(),
            request.Language.Trim(),
            effectiveExperienceLevel,
            effectiveTotalXp,
            effectiveXpBudget.MinXpBudget,
            effectiveXpBudget.MaxXpBudget,
            effectiveXpBudget.TargetXpBudget
        );

        var aiRequest = new AiCompletionRequestV1Dto(
            Model: string.Empty,
            Messages: messages,
            ResponseFormat: new AiResponseFormatV1Dto("json_object")
        );

        var aiResponse = await _aiRequestService.RequestOpenRouterCompletion(aiRequest, cancellationToken);
        if (!aiResponse.Sucesso || string.IsNullOrWhiteSpace(aiResponse.Dados))
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro(aiResponse.Mensagem ?? "Falha ao gerar o roadmap com inteligência artificial.");
        }

        AiRoadmapOutputDto? aiRoadmap;
        try
        {
            var options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true,
                NumberHandling = System.Text.Json.Serialization.JsonNumberHandling.AllowReadingFromString
            };
            aiRoadmap = JsonSerializer.Deserialize<AiRoadmapOutputDto>(aiResponse.Dados, options);
        }
        catch (JsonException ex)
        {
            var preview = aiResponse.Dados.Length > 500
                ? aiResponse.Dados[..500] + "..."
                : aiResponse.Dados;
            _logger.LogError(ex, "Erro ao desserializar JSON do roadmap gerado pela IA. Prévia recebida: {Preview}", preview);
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("A resposta gerada pela IA não possui uma estrutura JSON válida.");
        }

        if (aiRoadmap == null || aiRoadmap.Topics == null || aiRoadmap.Topics.Count == 0)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("O roadmap gerado pela IA não contém tópicos válidos.");
        }

        // Trava matemática: garante que a soma dos tópicos gerados respeite o orçamento do nível
        aiRoadmap.Topics = _gamificationService.NormalizeTopicsXpToBudget(
            aiRoadmap.Topics,
            effectiveXpBudget.MinXpBudget,
            effectiveXpBudget.MaxXpBudget);

        UserTechProfile profile;
        await using (var transaction = await _context.Database.BeginTransactionAsync(cancellationToken))
        {
            try
            {
                var nowUtc = DateTime.UtcNow;
                var techProgress = await _context.UserTechProgresses
                    .FirstOrDefaultAsync(t => t.UserId == userId && t.TechKey == techKey, cancellationToken);

                if (initialPlacement != null)
                {
                    if (techProgress == null)
                    {
                        techProgress = new UserTechProgress
                        {
                            UserId = userId,
                            Stack = trimmedStack,
                            Language = trimmedLanguage,
                            Specialty = trimmedSpecialty,
                            TechKey = techKey,
                            TotalXp = initialPlacement.InitialXp,
                            LevelNumber = initialPlacement.LevelNumber,
                            LevelTitle = initialPlacement.LevelTitle,
                            UpdatedAtUtc = nowUtc
                        };
                        _context.UserTechProgresses.Add(techProgress);
                    }
                    else if (IsTechProgressUninitialized(techProgress))
                    {
                        techProgress.Stack = trimmedStack;
                        techProgress.Language = trimmedLanguage;
                        techProgress.Specialty = trimmedSpecialty;
                        techProgress.TotalXp = initialPlacement.InitialXp;
                        techProgress.LevelNumber = initialPlacement.LevelNumber;
                        techProgress.LevelTitle = initialPlacement.LevelTitle;
                        techProgress.UpdatedAtUtc = nowUtc;
                    }
                    else
                    {
                        techProgress.UpdatedAtUtc = nowUtc;
                    }
                }
                else if (techProgress != null)
                {
                    // Atualiza o timestamp para tornar este framework o mais recente no GET /api/v1/auth/me
                    techProgress.UpdatedAtUtc = nowUtc;
                }

                profile = new UserTechProfile
                {
                    IdUser = userId,
                    Specialty = trimmedSpecialty,
                    Stack = trimmedStack,
                    Language = trimmedLanguage,
                    RoadmapTopics = aiRoadmap.Topics.Select(t => new RoadmapTopics
                    {
                        Title = t.Title?.Trim() ?? string.Empty,
                        Challenge = t.Challenge?.Trim() ?? string.Empty,
                        PointsXpTotal = t.PointsXpTotal,
                        PercentProgress = 0,
                        IsCompleted = false,
                        RoadmapLessons = (t.Lessons ?? new List<AiLessonOutputDto>()).Select(l => new RoadmapLessons
                        {
                            Subject = l.Subject?.Trim() ?? string.Empty,
                            ExplanationOfTheSubject = l.ExplanationOfTheSubject?.Trim() ?? string.Empty
                        }).ToList()
                    }).ToList()
                };

                if (techProgress != null)
                {
                    if (techProgress.Id > 0)
                    {
                        profile.TechProgressId = techProgress.Id;
                    }
                    else
                    {
                        profile.TechProgress = techProgress;
                    }
                }

                _context.UserTechProfiles.Add(profile);
                await _context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync(cancellationToken);
                _logger.LogError(ex, "Erro ao persistir o roadmap no banco de dados para o usuário {UserId}.", userId);
                return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Ocorreu um erro ao salvar o roadmap no banco de dados.");
            }
        }

        EnqueueInitialLessonsPrefetch(profile, userId);

        var responseDto = MapToResponseDto(profile, effectiveExperienceLevel);
        return ApiResponse<CreateRoadmapResponseV1Dto>.Ok(responseDto, "Roadmap gerado e salvo com sucesso.");
    }

    // Recuperar os detalhes completos de uma trilha específica para exibição na tela de estudos do aluno.
    public async Task<ApiResponse<CreateRoadmapResponseV1Dto>> GetRoadmapByIdAsync(
        int roadmapId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var responseDto = await _context.UserTechProfiles
            .AsNoTracking()
            .Where(p => p.RoadmapId == roadmapId && p.IdUser == userId)
            .Select(p => new CreateRoadmapResponseV1Dto
            {
                RoadmapId = p.RoadmapId,
                IdUser = p.IdUser,
                Specialty = p.Specialty ?? string.Empty,
                Stack = p.Stack ?? string.Empty,
                Language = p.Language ?? string.Empty,
                ExperienceLevel = p.TechProgress != null
                    ? p.TechProgress.LevelTitle ?? string.Empty
                    : (p.User != null ? p.User.LevelTitle ?? string.Empty : string.Empty),
                Topics = p.RoadmapTopics.Select(t => new RoadmapTopicResponseV1Dto
                {
                    IdTopic = t.IdTopic,
                    RoadmapId = t.RoadmapId,
                    Title = t.Title ?? string.Empty,
                    Challenge = t.Challenge ?? string.Empty,
                    PointsXpTotal = t.PointsXpTotal,
                    PercentProgress = t.PercentProgress,
                    IsCompleted = t.IsCompleted,
                    Lessons = t.RoadmapLessons.Select(l => new RoadmapLessonResponseV1Dto
                    {
                        IdLesson = l.IdLesson,
                        RoadmapTopicId = l.RoadmapTopicId,
                        Subject = l.Subject ?? string.Empty,
                        ExplanationOfTheSubject = l.ExplanationOfTheSubject ?? string.Empty,
                        HasGeneratedContent = !string.IsNullOrEmpty(l.GeneratedContent)
                    }).ToList()
                }).ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (responseDto == null)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Roadmap não encontrado.");
        }

        PopulateRoadmapTotals(responseDto);
        return ApiResponse<CreateRoadmapResponseV1Dto>.Ok(responseDto);
    }
    
    // Listar todas as trilhas já criadas pelo usuário (para exibir no painel/dashboard de "Meus Roadmaps").
    public async Task<ApiResponse<IEnumerable<CreateRoadmapResponseV1Dto>>> GetUserRoadmapsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var dtos = await _context.UserTechProfiles
            .AsNoTracking()
            .Where(p => p.IdUser == userId)
            .OrderByDescending(p => p.RoadmapId)
            .Select(p => new CreateRoadmapResponseV1Dto
            {
                RoadmapId = p.RoadmapId,
                IdUser = p.IdUser,
                Specialty = p.Specialty ?? string.Empty,
                Stack = p.Stack ?? string.Empty,
                Language = p.Language ?? string.Empty,
                ExperienceLevel = p.TechProgress != null
                    ? p.TechProgress.LevelTitle ?? string.Empty
                    : (p.User != null ? p.User.LevelTitle ?? string.Empty : string.Empty),
                Topics = p.RoadmapTopics.Select(t => new RoadmapTopicResponseV1Dto
                {
                    IdTopic = t.IdTopic,
                    RoadmapId = t.RoadmapId,
                    Title = t.Title ?? string.Empty,
                    Challenge = t.Challenge ?? string.Empty,
                    PointsXpTotal = t.PointsXpTotal,
                    PercentProgress = t.PercentProgress,
                    IsCompleted = t.IsCompleted,
                    Lessons = t.RoadmapLessons.Select(l => new RoadmapLessonResponseV1Dto
                    {
                        IdLesson = l.IdLesson,
                        RoadmapTopicId = l.RoadmapTopicId,
                        Subject = l.Subject ?? string.Empty,
                        ExplanationOfTheSubject = l.ExplanationOfTheSubject ?? string.Empty,
                        HasGeneratedContent = !string.IsNullOrEmpty(l.GeneratedContent)
                    }).ToList()
                }).ToList()
            })
            .ToListAsync(cancellationToken);

        foreach (var dto in dtos)
        {
            PopulateRoadmapTotals(dto);
        }

        return ApiResponse<IEnumerable<CreateRoadmapResponseV1Dto>>.Ok(dtos);
    }

    public async Task<ApiResponse<CompleteTopicResponseV1Dto>> CompleteTopicAsync(
        int topicId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        if (topicId <= 0 || userId <= 0)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Identificadores inválidos.");
        }

        var topic = await _context.RoadmapTopics
            .Include(t => t.UserTechProfiles)
                .ThenInclude(p => p.TechProgress)
            .FirstOrDefaultAsync(t => t.IdTopic == topicId, cancellationToken);

        if (topic == null)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Tópico não encontrado.");
        }

        // Validação estrita de propriedade (BOLA/IDOR)
        if (topic.UserTechProfiles == null || topic.UserTechProfiles.IdUser != userId)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Acesso negado: o tópico não pertence ao usuário autenticado.");
        }

        var userExists = await _context.AppUsers
            .AsNoTracking()
            .AnyAsync(u => u.Id == userId, cancellationToken);

        if (!userExists)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Usuário não encontrado.");
        }

        var stackName = topic.UserTechProfiles.Stack?.Trim() ?? string.Empty;
        var languageName = topic.UserTechProfiles.Language?.Trim() ?? string.Empty;
        var specialtyName = topic.UserTechProfiles.Specialty?.Trim() ?? string.Empty;
        var techKey = _gamificationService.NormalizeTechKey(stackName, languageName);

        var alreadyTransacted = await _context.UserXpTransactions
            .AnyAsync(tx => tx.UserId == userId && tx.TopicId == topicId, cancellationToken);

        // Idempotência: se o tópico já foi concluído ou já houve transação de XP, retorna 0 XP ganho
        if (topic.IsCompleted || alreadyTransacted)
        {
            var currentTechProgress = topic.UserTechProfiles.TechProgress
                ?? await _context.UserTechProgresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(t => t.UserId == userId && t.TechKey == techKey, cancellationToken);

            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, stackName, languageName, specialtyName, xpEarned: 0, currentTechProgress, leveledUp: false, isCompleted: true),
                "Tópico já concluído anteriormente.");
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            topic.IsCompleted = true;
            topic.PercentProgress = 100;

            var xpEarned = Math.Max(0, topic.PointsXpTotal);
            var nowUtc = DateTime.UtcNow;

            var techProgress = topic.UserTechProfiles.TechProgress;
            if (techProgress == null)
            {
                techProgress = await _context.UserTechProgresses
                    .FirstOrDefaultAsync(t => t.UserId == userId && t.TechKey == techKey, cancellationToken);

                if (techProgress == null)
                {
                    var initialLevel = _gamificationService.CalculateLevel(0);
                    techProgress = new UserTechProgress
                    {
                        UserId = userId,
                        Stack = stackName,
                        Language = languageName,
                        Specialty = specialtyName,
                        TechKey = techKey,
                        TotalXp = 0,
                        LevelNumber = initialLevel.LevelNumber,
                        LevelTitle = initialLevel.LevelTitle,
                        UpdatedAtUtc = nowUtc
                    };
                    _context.UserTechProgresses.Add(techProgress);
                }

                topic.UserTechProfiles.TechProgress = techProgress;
            }

            var previousTechLevelNumber = techProgress.LevelNumber;
            techProgress.TotalXp += xpEarned;

            var newTechLevel = _gamificationService.CalculateLevel(techProgress.TotalXp);
            var leveledUp = newTechLevel.LevelNumber > previousTechLevelNumber;

            techProgress.LevelNumber = newTechLevel.LevelNumber;
            techProgress.LevelTitle = newTechLevel.LevelTitle;
            techProgress.UpdatedAtUtc = nowUtc;

            var xpTransaction = new UserXpTransaction
            {
                UserId = userId,
                TopicId = topicId,
                XpAmount = xpEarned,
                CreatedAtUtc = nowUtc,
                TechProgress = techProgress
            };
            if (techProgress.Id > 0)
            {
                xpTransaction.TechProgressId = techProgress.Id;
            }

            _context.UserXpTransactions.Add(xpTransaction);

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            await EnqueueNextTopicPrefetchAsync(topic.RoadmapId, topic.IdTopic, userId, cancellationToken);

            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, stackName, languageName, specialtyName, xpEarned, techProgress, leveledUp, isCompleted: true),
                "Tópico concluído com sucesso.");
        }
        catch (DbUpdateException ex)
        {
            await transaction.RollbackAsync(cancellationToken);

            var duplicateTx = await _context.UserXpTransactions
                .AsNoTracking()
                .AnyAsync(tx => tx.UserId == userId && tx.TopicId == topicId, cancellationToken);

            if (duplicateTx)
            {
                var latestTechProgress = await _context.UserTechProgresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(t => t.UserId == userId && t.TechKey == techKey, cancellationToken);

                return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                    BuildCompleteTopicDto(topic.IdTopic, stackName, languageName, specialtyName, xpEarned: 0, latestTechProgress, leveledUp: false, isCompleted: true),
                    "Tópico já concluído anteriormente.");
            }

            _logger.LogError(ex, "Erro de persistência ao concluir o tópico {TopicId} para o usuário {UserId}.", topicId, userId);
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Ocorreu um erro ao concluir o tópico.");
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync(cancellationToken);
            _logger.LogError(ex, "Erro ao concluir o tópico {TopicId} para o usuário {UserId}.", topicId, userId);
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Ocorreu um erro ao concluir o tópico.");
        }
    }

    private void EnqueueInitialLessonsPrefetch(UserTechProfile profile, int userId)
    {
        if (_lessonPrefetchQueue == null || !_prefetchSettings.Enabled || _prefetchSettings.InitialLessonsCount <= 0)
        {
            return;
        }

        var initialLessonIds = profile.RoadmapTopics
            .OrderBy(t => t.IdTopic)
            .SelectMany(t => t.RoadmapLessons.OrderBy(l => l.IdLesson))
            .Take(_prefetchSettings.InitialLessonsCount)
            .Select(l => l.IdLesson);

        foreach (var lessonId in initialLessonIds)
        {
            _lessonPrefetchQueue.TryEnqueue(lessonId, userId);
        }
    }

    private async Task EnqueueNextTopicPrefetchAsync(
        int roadmapId,
        int completedTopicId,
        int userId,
        CancellationToken cancellationToken)
    {
        if (_lessonPrefetchQueue == null || !_prefetchSettings.Enabled || _prefetchSettings.LookaheadCount <= 0)
        {
            return;
        }

        try
        {
            var nextLessonIds = await _context.RoadmapLessons
                .AsNoTracking()
                .Where(l =>
                    l.RoadmapTopics.RoadmapId == roadmapId &&
                    l.RoadmapTopicId > completedTopicId &&
                    string.IsNullOrEmpty(l.GeneratedContent))
                .OrderBy(l => l.RoadmapTopicId)
                .ThenBy(l => l.IdLesson)
                .Select(l => l.IdLesson)
                .Take(_prefetchSettings.LookaheadCount)
                .ToListAsync(cancellationToken);

            foreach (var lessonId in nextLessonIds)
            {
                _lessonPrefetchQueue.TryEnqueue(lessonId, userId);
            }
        }
        catch (OperationCanceledException)
        {
            // Não falha a conclusão do tópico se o cliente cancelar durante o enfileiramento de prefetch
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "[LessonPrefetch] Falha não bloqueante ao enfileirar aulas do próximo tópico | roadmapId={RoadmapId} | completedTopicId={TopicId}",
                roadmapId,
                completedTopicId);
        }
    }

    private static bool IsTechProgressUninitialized(UserTechProgress? progress) =>
        progress == null
        || progress.LevelNumber <= 0
        || string.IsNullOrWhiteSpace(progress.LevelTitle)
        || string.Equals(progress.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

    private static CompleteTopicResponseV1Dto BuildCompleteTopicDto(
        int topicId,
        string stack,
        string language,
        string specialty,
        int xpEarned,
        UserTechProgress? techProgress,
        bool leveledUp,
        bool isCompleted)
    {
        return new CompleteTopicResponseV1Dto
        {
            TopicId = topicId,
            Stack = techProgress?.Stack ?? stack,
            Language = techProgress?.Language ?? language,
            Specialty = techProgress?.Specialty ?? specialty,
            XpEarned = xpEarned,
            TotalXp = techProgress?.TotalXp ?? 0,
            LevelNumber = techProgress?.LevelNumber ?? 0,
            LevelTitle = techProgress?.LevelTitle ?? GamificationService.NotInformedLevelTitle,
            LeveledUp = leveledUp,
            IsCompleted = isCompleted
        };
    }

    private static CreateRoadmapResponseV1Dto MapToResponseDto(UserTechProfile profile, string experienceLevel)
    {
        var topics = profile.RoadmapTopics?.Select(t => new RoadmapTopicResponseV1Dto
        {
            IdTopic = t.IdTopic,
            RoadmapId = t.RoadmapId,
            Title = t.Title,
            Challenge = t.Challenge,
            PointsXpTotal = t.PointsXpTotal,
            PercentProgress = t.PercentProgress,
            IsCompleted = t.IsCompleted,
            Lessons = t.RoadmapLessons?.Select(l => new RoadmapLessonResponseV1Dto
            {
                IdLesson = l.IdLesson,
                RoadmapTopicId = l.RoadmapTopicId,
                Subject = l.Subject,
                ExplanationOfTheSubject = l.ExplanationOfTheSubject,
                HasGeneratedContent = !string.IsNullOrWhiteSpace(l.GeneratedContent)
            }).ToList() ?? new List<RoadmapLessonResponseV1Dto>()
        }).ToList() ?? new List<RoadmapTopicResponseV1Dto>();

        var dto = new CreateRoadmapResponseV1Dto
        {
            RoadmapId = profile.RoadmapId,
            IdUser = profile.IdUser,
            Specialty = profile.Specialty,
            Stack = profile.Stack,
            Language = profile.Language,
            ExperienceLevel = !string.IsNullOrWhiteSpace(experienceLevel) ? experienceLevel : profile.User?.LevelTitle ?? string.Empty,
            Topics = topics
        };

        PopulateRoadmapTotals(dto);
        return dto;
    }

    private static void PopulateRoadmapTotals(CreateRoadmapResponseV1Dto dto)
    {
        dto.TotalXp = dto.Topics.Sum(t => t.PointsXpTotal);
        dto.PercentProgress = dto.Topics.Count > 0
            ? (int)Math.Round(dto.Topics.Average(t => t.PercentProgress))
            : 0;
    }
}
