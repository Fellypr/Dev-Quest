using System.ComponentModel.DataAnnotations;

namespace BackEnd.Models
{
    public class Users
    {
        [Key]
        public int Id { get; set; }
        public string UserName { get; set; }
        public string Email{ get; set; }
        public string Password { get; set; }
        public string Level { get; set; }

        public int TotalXp { get; set; } = 0;
        public int LevelNumber { get; set; } = 1;
        public string LevelTitle { get; set; } = "Iniciante";

        public ICollection<UserTechProfile> UserTechProfiles { get; set; }
        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
        public ICollection<UserXpTransaction> XpTransactions { get; set; } = new List<UserXpTransaction>();
    }
}