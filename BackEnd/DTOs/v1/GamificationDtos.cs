#nullable enable

namespace BackEnd.DTOs.v1;

public record LevelInfoDto(
    int LevelNumber,
    string LevelTitle,
    int MinXp,
    int? NextLevelMinXp
);

public record XpBudgetDto(
    int LevelNumber,
    string LevelTitle,
    int MinXpBudget,
    int MaxXpBudget,
    int TargetXpBudget
);

public record InitialLevelPlacementDto(
    int LevelNumber,
    string LevelTitle,
    int InitialXp,
    XpBudgetDto XpBudget
);
