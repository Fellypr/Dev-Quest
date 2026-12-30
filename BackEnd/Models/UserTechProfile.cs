using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackEnd.Models
{
    public class UserTechProfile
    {
        [Key]
        public int RoadmapId{ get; set; }
        public string Specialty { get; set; }
        public string Stack{ get; set; }
        public string Language { get; set; }

        [ForeignKey("User")]
        public int IdUser { get; set; }
        public Users User { get; set; }

        public int? SpecialtyProgressId { get; set; }

        [ForeignKey("SpecialtyProgressId")]
        public UserSpecialtyProgress SpecialtyProgress { get; set; }

        public ICollection<RoadmapTopics> RoadmapTopics { get; set; }
    }
}
