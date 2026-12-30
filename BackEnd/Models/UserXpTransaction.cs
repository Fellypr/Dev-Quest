using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackEnd.Models
{
    public class UserXpTransaction
    {
        [Key]
        public int Id { get; set; }

        public int UserId { get; set; }

        public int TopicId { get; set; }

        public int? SpecialtyProgressId { get; set; }

        public int XpAmount { get; set; }

        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

        [ForeignKey("UserId")]
        public Users User { get; set; }

        [ForeignKey("TopicId")]
        public RoadmapTopics Topic { get; set; }

        [ForeignKey("SpecialtyProgressId")]
        public UserSpecialtyProgress SpecialtyProgress { get; set; }
    }
}
