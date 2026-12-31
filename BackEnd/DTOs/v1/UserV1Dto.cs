#nullable enable
using System.Text.Json.Serialization;

namespace BackEnd.DTOs.v1
{
    public class UserV1Dto
    {
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class UserV1Response
    {
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public string? ActiveStack { get; set; }
        public string? ActiveLanguage { get; set; }
        public int TotalXp { get; set; }
        public int LevelNumber { get; set; }
        public string LevelTitle { get; set; } = string.Empty;

        [JsonIgnore]
        public string? RefreshToken { get; set; }

        [JsonIgnore]
        public DateTime? RefreshTokenExpiresAt { get; set; }
    }

    public class UserProfileV1Dto
    {
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? ActiveStack { get; set; }
        public string? ActiveLanguage { get; set; }
        public int TotalXp { get; set; }
        public int LevelNumber { get; set; }
        public string LevelTitle { get; set; } = string.Empty;
        public int? NextLevelMinXp { get; set; }
    }
}
