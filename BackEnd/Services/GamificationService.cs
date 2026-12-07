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

    private static readonly LevelTier[] Tiers =
    [
        new(0,  "Não Informado",  0,     0,    0,    0),
        new(1,  "Estagiário III", 0,     200,  350,  275),
        new(2,  "Estagiário II",  500,   250,  450,  350),
        new(3,  "Estagiário I",   1000,  350,  550,  450),
        new(4,  "Júnior III",     2000,  500,  750,  625),
        new(5,  "Júnior II",      3000,  550,  800,  675),
        new(6,  "Júnior I",       4000,  650,  900,  775),
        new(7,  "Pleno III",      4500,  800,  1050, 925),
        new(8,  "Pleno II",       6000,  900,  1200, 1050),
        new(9,  "Pleno I",        8000,  1000, 1350, 1175),
        new(10, "Sênior III",     10500, 1150, 1500, 1325),
        new(11, "Sênior II",      13500, 1300, 1700, 1500),
        new(12, "Sênior I",       17000, 1500, 2000, 1750)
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
        // XP negativo indica erro/estado inválido -> retorna índice 0 ("Não Informado")
        if (totalXp < 0)
        {
            return 0;
        }

        for (int i = Tiers.Length - 1; i >= 1; i--)
        {
            if (totalXp >= Tiers[i].MinXp)
            {
                return i;
            }
        }

        return 0;
    }
}
