#nullable enable

namespace BackEnd.DTOs.v1;

public class CompleteTopicResponseV1Dto
{
    public int TopicId { get; set; }
    public string Stack { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string Specialty { get; set; } = string.Empty;
    public int XpEarned { get; set; }
    public int TotalXp { get; set; }
    public int LevelNumber { get; set; }
    public string LevelTitle { get; set; } = string.Empty;
    public bool LeveledUp { get; set; }
    public bool IsCompleted { get; set; }
}
