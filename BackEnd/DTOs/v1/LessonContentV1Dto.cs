#nullable enable
using System.Text.Json.Serialization;

namespace BackEnd.DTOs.v1;

public class LessonContentResponseV1Dto
{
    public int IdLesson { get; set; }
    public int RoadmapTopicId { get; set; }
    public string Subject { get; set; } = string.Empty;
    public string ExplanationOfTheSubject { get; set; } = string.Empty;
    public string GeneratedContent { get; set; } = string.Empty;
    public bool FromCache { get; set; }
}

public class AiLessonContentOutputDto
{
    [JsonPropertyName("markdownContent")]
    public string? MarkdownContent { get; set; }

    [JsonPropertyName("content")]
    public string? Content { get; set; }
}
