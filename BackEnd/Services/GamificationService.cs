#nullable enable
using BackEnd.DTOs.v1;
using BackEnd.interfaces;

namespace BackEnd.services;

public class GamificationService : IGamificationService
{
    private sealed record LevelTier(
        int LevelNumber,
        string LevelTitle,
        int MinXp,
        int MinXpBudget,
        int MaxXpBudget,
        int TargetXpBudget
    );

    // Tabela central com todas as faixas de progressão e orçamentos de XP por trilha
    private static readonly LevelTier[] Tiers =
    [
        new(1, "Estagiário", 0,    300,  500,  400),
        new(2, "Júnior I",   500,  450,  650,  550),
        new(3, "Júnior II",  1500, 500,  800,  650),
        new(4, "Pleno",      3000, 800,  1100, 950),
        new(5, "Sênior",     6000, 1100, 1500, 1300)
    ];

    public LevelInfoDto CalculateLevel(int totalXp)
    {
        int currentIndex = FindTierIndex(totalXp);
        var currentTier = Tiers[currentIndex];

        int? nextLevelMinXp = currentIndex + 1 < Tiers.Length
            ? Tiers[currentIndex + 1].MinXp
            : null;

        return new LevelInfoDto(
            currentTier.LevelNumber,
            currentTier.LevelTitle,
            currentTier.MinXp,
            nextLevelMinXp
        );
    }

    public XpBudgetDto CalculateRoadmapXpBudget(int totalXp)
    {
        var tier = Tiers[FindTierIndex(totalXp)];

        return new XpBudgetDto(
            tier.LevelNumber,
            tier.LevelTitle,
            tier.MinXpBudget,
            tier.MaxXpBudget,
            tier.TargetXpBudget
        );
    }

    public List<AiTopicOutputDto> NormalizeTopicsXpToBudget(
        List<AiTopicOutputDto> topics,
        int minXpBudget,
        int maxXpBudget)
    {
        if (topics == null || topics.Count == 0)
        {
            return new List<AiTopicOutputDto>();
        }

        // Garante peso positivo em todos os tópicos antes da proporção
        foreach (var topic in topics)
        {
            if (topic.PointsXpTotal <= 0)
            {
                topic.PointsXpTotal = 50;
            }
        }

        int currentSum = topics.Sum(t => t.PointsXpTotal);
        if (currentSum >= minXpBudget && currentSum <= maxXpBudget)
        {
            return topics;
        }

        int targetSum = currentSum > maxXpBudget ? maxXpBudget : minXpBudget;
        double factor = (double)targetSum / currentSum;

        foreach (var topic in topics)
        {
            topic.PointsXpTotal = Math.Max(1, (int)Math.Round(topic.PointsXpTotal * factor));
        }

        // Ajusta no último tópico qualquer sobra de arredondamento para fechar exatamente no teto/piso
        int diff = targetSum - topics.Sum(t => t.PointsXpTotal);
        if (diff != 0)
        {
            var lastTopic = topics[^1];
            lastTopic.PointsXpTotal = Math.Max(1, lastTopic.PointsXpTotal + diff);
        }

        return topics;
    }

    private static int FindTierIndex(int totalXp)
    {
        int safeXp = Math.Max(0, totalXp);

        for (int i = Tiers.Length - 1; i >= 0; i--)
        {
            if (safeXp >= Tiers[i].MinXp)
            {
                return i;
            }
        }

        return 0;
    }
}
