#nullable enable
using BackEnd.DTOs.v1;

namespace BackEnd.interfaces;

public interface IGamificationService
{
    IReadOnlyList<string> ValidExperienceLevels { get; }
    IReadOnlyList<string> ValidInitialExperienceLevels { get; }
    LevelInfoDto CalculateLevel(int totalXp);
    XpBudgetDto CalculateRoadmapXpBudget(int totalXp);
    XpBudgetDto? CalculateRoadmapXpBudgetByLevel(string? experienceLevel);
    InitialLevelPlacementDto? ResolveInitialLevelPlacement(string? experienceLevel);
    List<AiTopicOutputDto> NormalizeTopicsXpToBudget(List<AiTopicOutputDto> topics, int minXpBudget, int maxXpBudget);
    string NormalizeTechKey(string? stack, string? language = null);
}
