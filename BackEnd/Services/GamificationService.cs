#nullable enable
using System.Globalization;
using System.Text;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;

namespace BackEnd.services;

public class GamificationService : IGamificationService
{
    public const string NotInformedLevelTitle = "Não Informado";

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
        new(0,  NotInformedLevelTitle, 0,     0,    0,    0),
        new(1,  "Estagiário III",      0,     200,  350,  275),
        new(2,  "Estagiário II",       500,   250,  450,  350),
        new(3,  "Estagiário I",        1000,  350,  550,  450),
        new(4,  "Júnior III",          2000,  500,  750,  625),
        new(5,  "Júnior II",           3000,  550,  800,  675),
        new(6,  "Júnior I",            4000,  650,  900,  775),
        new(7,  "Pleno III",           4500,  800,  1050, 925),
        new(8,  "Pleno II",            6000,  900,  1200, 1050),
        new(9,  "Pleno I",             8000,  1000, 1350, 1175),
        new(10, "Sênior III",          10500, 1150, 1500, 1325),
        new(11, "Sênior II",           13500, 1300, 1700, 1500),
        new(12, "Sênior I",            17000, 1500, 2000, 1750)
    ];

    private static readonly IReadOnlyList<string> ValidLevelTitles = Tiers
        .Skip(1)
        .Select(t => t.LevelTitle)
        .ToArray();

    private static readonly LevelTier[] InitialPlacementTiers =
    [
        Tiers[1],
        Tiers[4],
        Tiers[7],
        Tiers[10]
    ];

    private static readonly IReadOnlyList<string> ValidInitialLevelTitles = InitialPlacementTiers
        .Select(t => t.LevelTitle)
        .ToArray();

    private static readonly Dictionary<string, LevelTier> LevelLookup = BuildLevelLookup();

    private static readonly Dictionary<string, LevelTier> InitialPlacementLookup = BuildInitialPlacementLookup();

    private static readonly Dictionary<string, string> TechAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["react"] = "react",
        ["react.js"] = "react",
        ["reactjs"] = "react",
        ["react js"] = "react",
        ["react native"] = "react-native",
        ["react-native"] = "react-native",
        [".net"] = "dotnet",
        ["dotnet"] = "dotnet",
        [".net core"] = "dotnet",
        ["dotnet core"] = "dotnet",
        ["asp.net"] = "dotnet",
        ["asp.net core"] = "dotnet",
        ["aspnet"] = "dotnet",
        ["aspnet core"] = "dotnet",
        ["node"] = "nodejs",
        ["node.js"] = "nodejs",
        ["nodejs"] = "nodejs",
        ["node js"] = "nodejs",
        ["next"] = "nextjs",
        ["next.js"] = "nextjs",
        ["nextjs"] = "nextjs",
        ["next js"] = "nextjs",
        ["nest"] = "nestjs",
        ["nest.js"] = "nestjs",
        ["nestjs"] = "nestjs",
        ["nest js"] = "nestjs",
        ["vue"] = "vue",
        ["vue.js"] = "vue",
        ["vuejs"] = "vue",
        ["vue js"] = "vue",
        ["nuxt"] = "nuxt",
        ["nuxt.js"] = "nuxt",
        ["nuxtjs"] = "nuxt",
        ["angular"] = "angular",
        ["angular.js"] = "angular",
        ["angularjs"] = "angular",
        ["spring"] = "spring-boot",
        ["spring boot"] = "spring-boot",
        ["springboot"] = "spring-boot",
        ["c#"] = "csharp",
        ["csharp"] = "csharp",
        ["c sharp"] = "csharp",
        ["js"] = "javascript",
        ["javascript"] = "javascript",
        ["ts"] = "typescript",
        ["typescript"] = "typescript",
        ["py"] = "python",
        ["python"] = "python",
        ["go"] = "go",
        ["golang"] = "go"
    };

    public IReadOnlyList<string> ValidExperienceLevels => ValidLevelTitles;

    public IReadOnlyList<string> ValidInitialExperienceLevels => ValidInitialLevelTitles;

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

        return ToXpBudgetDto(tier);
    }

    public XpBudgetDto? CalculateRoadmapXpBudgetByLevel(string? experienceLevel)
    {
        if (string.IsNullOrWhiteSpace(experienceLevel))
        {
            return null;
        }

        var normalizedKey = NormalizeLevelKey(experienceLevel);
        return LevelLookup.TryGetValue(normalizedKey, out var tier)
            ? ToXpBudgetDto(tier)
            : null;
    }

    public InitialLevelPlacementDto? ResolveInitialLevelPlacement(string? experienceLevel)
    {
        if (string.IsNullOrWhiteSpace(experienceLevel))
        {
            return null;
        }

        var normalizedKey = NormalizeLevelKey(experienceLevel);
        if (!InitialPlacementLookup.TryGetValue(normalizedKey, out var tier))
        {
            return null;
        }

        return new InitialLevelPlacementDto(
            tier.LevelNumber,
            tier.LevelTitle,
            tier.MinXp,
            ToXpBudgetDto(tier)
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

    public string NormalizeTechKey(string? stack, string? language = null)
    {
        var primary = !string.IsNullOrWhiteSpace(stack) ? stack : language;
        if (string.IsNullOrWhiteSpace(primary))
        {
            return string.Empty;
        }

        var trimmed = primary.Trim();
        var decomposed = trimmed.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);
        bool previousWasWhitespace = false;

        foreach (var ch in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) == UnicodeCategory.NonSpacingMark)
            {
                continue;
            }

            if (char.IsWhiteSpace(ch))
            {
                if (!previousWasWhitespace)
                {
                    builder.Append(' ');
                    previousWasWhitespace = true;
                }
            }
            else
            {
                builder.Append(ch);
                previousWasWhitespace = false;
            }
        }

        var normalized = builder.ToString().Normalize(NormalizationForm.FormC).ToLowerInvariant();
        return TechAliases.TryGetValue(normalized, out var canonical) ? canonical : normalized;
    }

    private static XpBudgetDto ToXpBudgetDto(LevelTier tier) =>
        new(
            tier.LevelNumber,
            tier.LevelTitle,
            tier.MinXpBudget,
            tier.MaxXpBudget,
            tier.TargetXpBudget
        );

    private static Dictionary<string, LevelTier> BuildLevelLookup()
    {
        var lookup = new Dictionary<string, LevelTier>(StringComparer.OrdinalIgnoreCase);

        // Exclui o índice 0 ("Não Informado") da allowlist de níveis selecionáveis
        for (int i = 1; i < Tiers.Length; i++)
        {
            var tier = Tiers[i];
            lookup[NormalizeLevelKey(tier.LevelTitle)] = tier;
        }

        // Aliases de senioridade base (com ou sem acento, via NormalizeLevelKey)
        lookup["Estagiario"] = lookup["Estagiario III"];
        lookup["Junior"] = lookup["Junior III"];
        lookup["Pleno"] = lookup["Pleno III"];
        lookup["Senior"] = lookup["Senior III"];

        return lookup;
    }

    private static Dictionary<string, LevelTier> BuildInitialPlacementLookup()
    {
        var lookup = new Dictionary<string, LevelTier>(StringComparer.OrdinalIgnoreCase);

        foreach (var tier in InitialPlacementTiers)
        {
            lookup[NormalizeLevelKey(tier.LevelTitle)] = tier;
        }

        // Aliases de senioridade base (mapeiam sempre para o Tier III correspondente)
        lookup["Estagiario"] = lookup["Estagiario III"];
        lookup["Junior"] = lookup["Junior III"];
        lookup["Pleno"] = lookup["Pleno III"];
        lookup["Senior"] = lookup["Senior III"];

        return lookup;
    }

    private static string NormalizeLevelKey(string input)
    {
        var trimmed = input.Trim();
        var decomposed = trimmed.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);

        foreach (var ch in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(ch);
            }
        }

        return builder.ToString().Normalize(NormalizationForm.FormC);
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
