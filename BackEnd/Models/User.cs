using System.ComponentModel.DataAnnotations;
using BackEnd.services;

namespace BackEnd.Models
{
    public class Users
    {
        [Key]
        public int Id { get; set; }
        public string UserName { get; set; }
        public string Email{ get; set; }
        public string Password { get; set; }

        public int TotalXp { get; set; } = 0;
        public int LevelNumber { get; set; } = 0;
        public string LevelTitle { get; set; } = GamificationService.NotInformedLevelTitle;

        public ICollection<UserTechProfile> UserTechProfiles { get; set; }
        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
        public ICollection<UserXpTransaction> XpTransactions { get; set; } = new List<UserXpTransaction>();
        public ICollection<UserSpecialtyProgress> SpecialtyProgresses { get; set; } = new List<UserSpecialtyProgress>();
    }
}