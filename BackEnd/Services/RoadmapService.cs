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

        var user = await _context.AppUsers.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        if (user == null)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Usuário não encontrado.");
        }
        var trimmedSpecialty = request.Specialty.Trim();
        var specialtyKey = _gamificationService.NormalizeSpecialtyKey(trimmedSpecialty);

        var existingSpecialtyProgress = await _context.UserSpecialtyProgresses
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.UserId == userId && s.SpecialtyKey == specialtyKey, cancellationToken);

        var needsInitialPlacement = IsSpecialtyUninitialized(existingSpecialtyProgress);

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
                    $"Nível de experiência inicial inválido ou não informado. Para o primeiro roadmap de {trimmedSpecialty}, escolha um dos 4 níveis de entrada (Tier III): {validInitialLevels}.");
            }

            effectiveXpBudget = initialPlacement.XpBudget;
            effectiveExperienceLevel = initialPlacement.LevelTitle;
            effectiveTotalXp = initialPlacement.InitialXp;
        }
        else
        {
            // Calcula o nível real e o teto de XP permitido com base no saldo da especialidade
            effectiveXpBudget = _gamificationService.CalculateRoadmapXpBudget(existingSpecialtyProgress!.TotalXp);
            effectiveExperienceLevel = effectiveXpBudget.LevelTitle;
            effectiveTotalXp = existingSpecialtyProgress.TotalXp;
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
                var specialtyProgress = await _context.UserSpecialtyProgresses
                    .FirstOrDefaultAsync(s => s.UserId == userId && s.SpecialtyKey == specialtyKey, cancellationToken);

                if (initialPlacement != null)
                {
                    if (specialtyProgress == null)
                    {
                        specialtyProgress = new UserSpecialtyProgress
                        {
                            UserId = userId,
                            Specialty = trimmedSpecialty,
                            SpecialtyKey = specialtyKey,
                            TotalXp = initialPlacement.InitialXp,
                            LevelNumber = initialPlacement.LevelNumber,
                            LevelTitle = initialPlacement.LevelTitle,
                            UpdatedAtUtc = DateTime.UtcNow
                        };
                        _context.UserSpecialtyProgresses.Add(specialtyProgress);
                    }
                    else if (IsSpecialtyUninitialized(specialtyProgress))
                    {
                        specialtyProgress.Specialty = trimmedSpecialty;
                        specialtyProgress.TotalXp = initialPlacement.InitialXp;
                        specialtyProgress.LevelNumber = initialPlacement.LevelNumber;
                        specialtyProgress.LevelTitle = initialPlacement.LevelTitle;
                        specialtyProgress.UpdatedAtUtc = DateTime.UtcNow;
                    }

                    await _context.Entry(user).ReloadAsync(cancellationToken);
                    if (IsNewUser(user))
                    {
                        user.TotalXp = initialPlacement.InitialXp;
                        user.LevelNumber = initialPlacement.LevelNumber;
                        user.LevelTitle = initialPlacement.LevelTitle;
                    }
                }

                profile = new UserTechProfile
                {
                    IdUser = userId,
                    Specialty = trimmedSpecialty,
                    Stack = request.Stack.Trim(),
                    Language = request.Language.Trim(),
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

                if (initialPlacement != null && specialtyProgress != null)
                {
                    profile.SpecialtyProgress = specialtyProgress;
                }
                else if (specialtyProgress != null)
                {
                    profile.SpecialtyProgressId = specialtyProgress.Id;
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
                ExperienceLevel = p.SpecialtyProgress != null
                    ? p.SpecialtyProgress.LevelTitle ?? string.Empty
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
                ExperienceLevel = p.SpecialtyProgress != null
                    ? p.SpecialtyProgress.LevelTitle ?? string.Empty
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
                .ThenInclude(p => p.SpecialtyProgress)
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

        var user = await _context.AppUsers
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user == null)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Erro("Usuário não encontrado.");
        }

        var specialtyName = topic.UserTechProfiles.Specialty?.Trim() ?? string.Empty;
        var specialtyKey = _gamificationService.NormalizeSpecialtyKey(specialtyName);

        var alreadyTransacted = await _context.UserXpTransactions
            .AnyAsync(tx => tx.UserId == userId && tx.TopicId == topicId, cancellationToken);

        // Idempotência: se o tópico já foi concluído ou já houve transação de XP, retorna 0 XP ganho
        if (topic.IsCompleted || alreadyTransacted)
        {
            var currentSpecialtyProgress = topic.UserTechProfiles.SpecialtyProgress
                ?? await _context.UserSpecialtyProgresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(s => s.UserId == userId && s.SpecialtyKey == specialtyKey, cancellationToken);

            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, specialtyName, xpEarned: 0, currentSpecialtyProgress, user, leveledUp: false, isCompleted: true),
                "Tópico já concluído anteriormente.");
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            topic.IsCompleted = true;
            topic.PercentProgress = 100;

            var xpEarned = Math.Max(0, topic.PointsXpTotal);

            var specialtyProgress = topic.UserTechProfiles.SpecialtyProgress;
            if (specialtyProgress == null)
            {
                specialtyProgress = await _context.UserSpecialtyProgresses
                    .FirstOrDefaultAsync(s => s.UserId == userId && s.SpecialtyKey == specialtyKey, cancellationToken);

                if (specialtyProgress == null)
                {
                    var initialLevel = _gamificationService.CalculateLevel(0);
                    specialtyProgress = new UserSpecialtyProgress
                    {
                        UserId = userId,
                        Specialty = specialtyName,
                        SpecialtyKey = specialtyKey,
                        TotalXp = 0,
                        LevelNumber = initialLevel.LevelNumber,
                        LevelTitle = initialLevel.LevelTitle,
                        UpdatedAtUtc = DateTime.UtcNow
                    };
                    _context.UserSpecialtyProgresses.Add(specialtyProgress);
                }

                topic.UserTechProfiles.SpecialtyProgress = specialtyProgress;
            }

            var previousSpecialtyLevelNumber = specialtyProgress.LevelNumber;
            specialtyProgress.TotalXp += xpEarned;

            var newSpecialtyLevel = _gamificationService.CalculateLevel(specialtyProgress.TotalXp);
            var leveledUp = newSpecialtyLevel.LevelNumber > previousSpecialtyLevelNumber;

            specialtyProgress.LevelNumber = newSpecialtyLevel.LevelNumber;
            specialtyProgress.LevelTitle = newSpecialtyLevel.LevelTitle;
            specialtyProgress.UpdatedAtUtc = DateTime.UtcNow;

            user.TotalXp += xpEarned;
            var newGlobalLevel = _gamificationService.CalculateLevel(user.TotalXp);

            if (user.LevelNumber != newGlobalLevel.LevelNumber ||
                !string.Equals(user.LevelTitle, newGlobalLevel.LevelTitle, StringComparison.Ordinal))
            {
                user.LevelNumber = newGlobalLevel.LevelNumber;
                user.LevelTitle = newGlobalLevel.LevelTitle;
            }

            var xpTransaction = new UserXpTransaction
            {
                UserId = userId,
                TopicId = topicId,
                XpAmount = xpEarned,
                CreatedAtUtc = DateTime.UtcNow,
                SpecialtyProgress = specialtyProgress
            };
            if (specialtyProgress.Id > 0)
            {
                xpTransaction.SpecialtyProgressId = specialtyProgress.Id;
            }

            _context.UserXpTransactions.Add(xpTransaction);

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            await EnqueueNextTopicPrefetchAsync(topic.RoadmapId, topic.IdTopic, userId, cancellationToken);

            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, specialtyName, xpEarned, specialtyProgress, user, leveledUp, isCompleted: true),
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
                var latestUser = await _context.AppUsers
                    .AsNoTracking()
                    .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken) ?? user;

                var latestSpecialtyProgress = await _context.UserSpecialtyProgresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(s => s.UserId == userId && s.SpecialtyKey == specialtyKey, cancellationToken);

                return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                    BuildCompleteTopicDto(topic.IdTopic, specialtyName, xpEarned: 0, latestSpecialtyProgress, latestUser, leveledUp: false, isCompleted: true),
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

    private static bool IsNewUser(Users user) =>
        user.LevelNumber <= 0
        || string.IsNullOrWhiteSpace(user.LevelTitle)
        || string.Equals(user.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

    private static bool IsSpecialtyUninitialized(UserSpecialtyProgress? progress) =>
        progress == null
        || progress.LevelNumber <= 0
        || string.IsNullOrWhiteSpace(progress.LevelTitle)
        || string.Equals(progress.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

    private static CompleteTopicResponseV1Dto BuildCompleteTopicDto(
        int topicId,
        string specialty,
        int xpEarned,
        UserSpecialtyProgress? specialtyProgress,
        Users user,
        bool leveledUp,
        bool isCompleted)
    {
        return new CompleteTopicResponseV1Dto
        {
            TopicId = topicId,
            Specialty = specialtyProgress?.Specialty ?? specialty,
            XpEarned = xpEarned,
            TotalXp = specialtyProgress?.TotalXp ?? user.TotalXp,
            GlobalTotalXp = user.TotalXp,
            LevelNumber = specialtyProgress?.LevelNumber ?? user.LevelNumber,
            LevelTitle = specialtyProgress?.LevelTitle ?? user.LevelTitle,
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
