using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using BackEnd.services;

namespace BackEnd.Models
{
    public class UserTechProgress
    {
        [Key]
        public int Id { get; set; }

        public int UserId { get; set; }

        public string Stack { get; set; } = string.Empty;

        public string Language { get; set; } = string.Empty;

        public string Specialty { get; set; } = string.Empty;

        public string TechKey { get; set; } = string.Empty;

        public int TotalXp { get; set; } = 0;

        public int LevelNumber { get; set; } = 0;

        public string LevelTitle { get; set; } = GamificationService.NotInformedLevelTitle;

        public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

        [ForeignKey("UserId")]
        public Users User { get; set; }

        public ICollection<UserTechProfile> Roadmaps { get; set; } = new List<UserTechProfile>();
        public ICollection<UserXpTransaction> XpTransactions { get; set; } = new List<UserXpTransaction>();
    }
}
