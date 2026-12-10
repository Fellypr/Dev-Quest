#nullable enable
using System.Text.Json;
using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Models;
using BackEnd.Prompts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace BackEnd.services;

public class RoadmapService : IRoadmapService
{
    private readonly AppDbContext _context;
    private readonly IAiRequestService _aiRequestService;
    private readonly IGamificationService _gamificationService;
    private readonly ILogger<RoadmapService> _logger;

    public RoadmapService(
        AppDbContext context,
        IAiRequestService aiRequestService,
        IGamificationService gamificationService,
        ILogger<RoadmapService> logger)
    {
        _context = context;
        _aiRequestService = aiRequestService;
        _gamificationService = gamificationService;
        _logger = logger;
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
        var isNewUser = IsNewUser(user);

        InitialLevelPlacementDto? initialPlacement = null;
        XpBudgetDto effectiveXpBudget;
        string effectiveExperienceLevel;
        int effectiveTotalXp;

        if (isNewUser)
        {
            initialPlacement = _gamificationService.ResolveInitialLevelPlacement(request.ExperienceLevel);
            if (initialPlacement == null)
            {
                var validInitialLevels = string.Join(", ", _gamificationService.ValidInitialExperienceLevels);
                return ApiResponse<CreateRoadmapResponseV1Dto>.Erro(
                    $"Nível de experiência inicial inválido ou não informado. Para o primeiro roadmap, escolha um dos 4 níveis de entrada (Tier III): {validInitialLevels}.");
            }

            effectiveXpBudget = initialPlacement.XpBudget;
            effectiveExperienceLevel = initialPlacement.LevelTitle;
            effectiveTotalXp = initialPlacement.InitialXp;
        }
        else
        {
            // Calcula o nível real e o teto de XP permitido com base no saldo do usuário
            effectiveXpBudget = _gamificationService.CalculateRoadmapXpBudget(user.TotalXp);
            effectiveExperienceLevel = effectiveXpBudget.LevelTitle;
            effectiveTotalXp = user.TotalXp;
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
            Messages: messages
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
                if (initialPlacement != null)
                {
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
                    Specialty = request.Specialty.Trim(),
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

        var responseDto = MapToResponseDto(profile, effectiveExperienceLevel);
        return ApiResponse<CreateRoadmapResponseV1Dto>.Ok(responseDto, "Roadmap gerado e salvo com sucesso.");
    }

    // Recuperar os detalhes completos de uma trilha específica para exibição na tela de estudos do aluno.
    public async Task<ApiResponse<CreateRoadmapResponseV1Dto>> GetRoadmapByIdAsync(
        int roadmapId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var profile = await _context.UserTechProfiles
            .Include(p => p.User)
            .Include(p => p.RoadmapTopics)
                .ThenInclude(t => t.RoadmapLessons)
            .FirstOrDefaultAsync(p => p.RoadmapId == roadmapId && p.IdUser == userId, cancellationToken);

        if (profile == null)
        {
            return ApiResponse<CreateRoadmapResponseV1Dto>.Erro("Roadmap não encontrado.");
        }

        var responseDto = MapToResponseDto(profile, profile.User?.LevelTitle ?? string.Empty);
        return ApiResponse<CreateRoadmapResponseV1Dto>.Ok(responseDto);
    }
    
    // Listar todas as trilhas já criadas pelo usuário (para exibir no painel/dashboard de "Meus Roadmaps").
    public async Task<ApiResponse<IEnumerable<CreateRoadmapResponseV1Dto>>> GetUserRoadmapsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var profiles = await _context.UserTechProfiles
            .Include(p => p.User)
            .Include(p => p.RoadmapTopics)
                .ThenInclude(t => t.RoadmapLessons)
            .Where(p => p.IdUser == userId)
            .OrderByDescending(p => p.RoadmapId)
            .ToListAsync(cancellationToken);

        var dtos = profiles.Select(p => MapToResponseDto(p, p.User?.LevelTitle ?? string.Empty)).ToList();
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

        var alreadyTransacted = await _context.UserXpTransactions
            .AnyAsync(tx => tx.UserId == userId && tx.TopicId == topicId, cancellationToken);

        // Idempotência: se o tópico já foi concluído ou já houve transação de XP, retorna 0 XP ganho
        if (topic.IsCompleted || alreadyTransacted)
        {
            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, xpEarned: 0, user, leveledUp: false, isCompleted: true),
                "Tópico já concluído anteriormente.");
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        try
        {
            topic.IsCompleted = true;
            topic.PercentProgress = 100;

            var xpEarned = Math.Max(0, topic.PointsXpTotal);

            _context.UserXpTransactions.Add(new UserXpTransaction
            {
                UserId = userId,
                TopicId = topicId,
                XpAmount = xpEarned,
                CreatedAtUtc = DateTime.UtcNow
            });

            var previousLevelNumber = user.LevelNumber;
            user.TotalXp += xpEarned;

            var newLevel = _gamificationService.CalculateLevel(user.TotalXp);
            var leveledUp = newLevel.LevelNumber > previousLevelNumber;

            if (user.LevelNumber != newLevel.LevelNumber ||
                !string.Equals(user.LevelTitle, newLevel.LevelTitle, StringComparison.Ordinal))
            {
                user.LevelNumber = newLevel.LevelNumber;
                user.LevelTitle = newLevel.LevelTitle;
            }

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                BuildCompleteTopicDto(topic.IdTopic, xpEarned, user, leveledUp, isCompleted: true),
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
                return ApiResponse<CompleteTopicResponseV1Dto>.Ok(
                    BuildCompleteTopicDto(topic.IdTopic, xpEarned: 0, user, leveledUp: false, isCompleted: true),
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

    private static bool IsNewUser(Users user) =>
        user.LevelNumber <= 0
        || string.IsNullOrWhiteSpace(user.LevelTitle)
        || string.Equals(user.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

    private static CompleteTopicResponseV1Dto BuildCompleteTopicDto(
        int topicId,
        int xpEarned,
        Users user,
        bool leveledUp,
        bool isCompleted)
    {
        return new CompleteTopicResponseV1Dto
        {
            TopicId = topicId,
            XpEarned = xpEarned,
            TotalXp = user.TotalXp,
            LevelNumber = user.LevelNumber,
            LevelTitle = user.LevelTitle,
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
                ExplanationOfTheSubject = l.ExplanationOfTheSubject
            }).ToList() ?? new List<RoadmapLessonResponseV1Dto>()
        }).ToList() ?? new List<RoadmapTopicResponseV1Dto>();

        var totalXp = topics.Sum(t => t.PointsXpTotal);
        var overallProgress = topics.Count > 0
            ? (int)Math.Round(topics.Average(t => t.PercentProgress))
            : 0;

        return new CreateRoadmapResponseV1Dto
        {
            RoadmapId = profile.RoadmapId,
            IdUser = profile.IdUser,
            Specialty = profile.Specialty,
            Stack = profile.Stack,
            Language = profile.Language,
            ExperienceLevel = !string.IsNullOrWhiteSpace(experienceLevel) ? experienceLevel : profile.User?.LevelTitle ?? string.Empty,
            TotalXp = totalXp,
            PercentProgress = overallProgress,
            Topics = topics
        };
    }
}
