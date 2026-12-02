#nullable enable
using BackEnd.DTOs.v1;

namespace BackEnd.interfaces;

public interface IGamificationService
{
    LevelInfoDto CalculateLevel(int totalXp);
    XpBudgetDto CalculateRoadmapXpBudget(int totalXp);
    List<AiTopicOutputDto> NormalizeTopicsXpToBudget(List<AiTopicOutputDto> topics, int minXpBudget, int maxXpBudget);
}
