using Microsoft.EntityFrameworkCore;
using BackEnd.Models;
namespace BackEnd.Data
{
    public class AppDbContext : DbContext
    {
        public DbSet<Users> AppUsers {get;set;}
        public DbSet<UserTechProfile> UserTechProfiles {get;set;}
        public DbSet<RoadmapTopics> RoadmapTopics {get;set;}
        public DbSet<RoadmapLessons> RoadmapLessons {get;set;}
        public DbSet<RefreshToken> RefreshTokens {get;set;}
        public DbSet<UserXpTransaction> UserXpTransactions {get;set;}
        public DbSet<UserSpecialtyProgress> UserSpecialtyProgresses { get; set; }
        public AppDbContext (DbContextOptions<AppDbContext> options) : base(options)
        {}

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<RefreshToken>()
                .HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserTechProfile>()
                .HasOne(us => us.User)
                .WithMany(u => u.UserTechProfiles)
                .HasForeignKey(us => us.IdUser)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RoadmapTopics>()
                .HasOne(us => us.UserTechProfiles)
                .WithMany(u => u.RoadmapTopics) 
                .HasForeignKey(us => us.RoadmapId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<RoadmapLessons>()
                .HasOne(us => us.RoadmapTopics)
                .WithMany(u => u.RoadmapLessons) 
                .HasForeignKey(us => us.RoadmapTopicId)
                .OnDelete(DeleteBehavior.Cascade);

            // Índice único , garante no banco que um usuário não receba XP duplicado pelo mesmo tópico
            modelBuilder.Entity<UserXpTransaction>()
                .HasIndex(tx => new { tx.UserId, tx.TopicId })
                .IsUnique();

            modelBuilder.Entity<UserXpTransaction>()
                .HasOne(tx => tx.User)
                .WithMany(u => u.XpTransactions)
                .HasForeignKey(tx => tx.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserXpTransaction>()
                .HasOne(tx => tx.Topic)
                .WithMany()
                .HasForeignKey(tx => tx.TopicId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserSpecialtyProgress>()
                .HasIndex(sp => new { sp.UserId, sp.SpecialtyKey })
                .IsUnique();

            modelBuilder.Entity<UserSpecialtyProgress>()
                .HasOne(sp => sp.User)
                .WithMany(u => u.SpecialtyProgresses)
                .HasForeignKey(sp => sp.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserTechProfile>()
                .HasOne(utp => utp.SpecialtyProgress)
                .WithMany(sp => sp.Roadmaps)
                .HasForeignKey(utp => utp.SpecialtyProgressId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<UserXpTransaction>()
                .HasOne(tx => tx.SpecialtyProgress)
                .WithMany(sp => sp.XpTransactions)
                .HasForeignKey(tx => tx.SpecialtyProgressId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
};