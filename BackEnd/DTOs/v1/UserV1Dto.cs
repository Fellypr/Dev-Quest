using System.Text.Json.Serialization;

namespace BackEnd.DTOs.v1
{
    public class UserV1Dto
    {
        public string UserName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class SpecialtyProgressV1Dto
    {
        public string Specialty { get; set; } = string.Empty;
        public int TotalXp { get; set; }
        public int LevelNumber { get; set; }
        public string LevelTitle { get; set; } = string.Empty;
        public int? NextLevelMinXp { get; set; }
    }

    public class UserV1Response
    {
        public string UserName { get; set; }
        public string Email { get; set; }
        public string Token { get; set; }
        public int TotalXp { get; set; }
        public int LevelNumber { get; set; }
        public string LevelTitle { get; set; } = string.Empty;
        public List<SpecialtyProgressV1Dto> Specialties { get; set; } = new();

        [JsonIgnore]
        public string? RefreshToken { get; set; }

        [JsonIgnore]
        public DateTime? RefreshTokenExpiresAt { get; set; }
    }

    public class UserProfileV1Dto
    {
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int TotalXp { get; set; }
        public int LevelNumber { get; set; }
        public string LevelTitle { get; set; } = string.Empty;
        public int? NextLevelMinXp { get; set; }
        public List<SpecialtyProgressV1Dto> Specialties { get; set; } = new();
    }
}