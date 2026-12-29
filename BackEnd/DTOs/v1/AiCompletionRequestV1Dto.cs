#nullable enable
using System.Text.Json.Serialization;

namespace BackEnd.DTOs.v1;

public record AiCompletionRequestV1Dto(
    [property: JsonPropertyName("model")] string Model,
    [property: JsonPropertyName("messages")] IEnumerable<AiMessageV1Dto> Messages,
    [property: JsonPropertyName("temperature"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] double? Temperature = null,
    [property: JsonPropertyName("response_format"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] AiResponseFormatV1Dto? ResponseFormat = null,
    [property: JsonPropertyName("stream")] bool Stream = false,
    [property: JsonPropertyName("reasoning"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] AiReasoningV1Dto? Reasoning = null
);

public record AiMessageV1Dto(
    [property: JsonPropertyName("role")] string Role,
    [property: JsonPropertyName("content")] string Content
);

public record AiResponseFormatV1Dto(
    [property: JsonPropertyName("type")] string Type
);

public record AiReasoningV1Dto(
    [property: JsonPropertyName("effort")] string Effort
);
