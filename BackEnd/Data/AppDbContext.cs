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
        public DbSet<UserTechProgress> UserTechProgresses { get; set; }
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

            modelBuilder.Entity<UserTechProgress>()
                .HasIndex(tp => new { tp.UserId, tp.TechKey })
                .IsUnique();

            // Índice composto para consulta rápida do framework mais recente no GET /api/v1/auth/me
            modelBuilder.Entity<UserTechProgress>()
                .HasIndex(tp => new { tp.UserId, tp.UpdatedAtUtc });

            modelBuilder.Entity<UserTechProgress>()
                .HasOne(tp => tp.User)
                .WithMany(u => u.TechProgresses)
                .HasForeignKey(tp => tp.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<UserTechProfile>()
                .HasOne(utp => utp.TechProgress)
                .WithMany(tp => tp.Roadmaps)
                .HasForeignKey(utp => utp.TechProgressId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<UserXpTransaction>()
                .HasOne(tx => tx.TechProgress)
                .WithMany(tp => tp.XpTransactions)
                .HasForeignKey(tx => tx.TechProgressId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
};