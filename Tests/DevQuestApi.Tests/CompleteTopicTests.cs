using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using BackEnd.controller;
using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Models;
using BackEnd.services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace DevQuestApi.Tests
{
    public class CompleteTopicTests
    {
        private AppDbContext CreateInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
                .Options;

            return new AppDbContext(options);
        }

        private static RoadmapService CreateService(AppDbContext context)
        {
            var aiMock = new Mock<IAiRequestService>();
            var loggerMock = new Mock<ILogger<RoadmapService>>();
            var gamificationService = new GamificationService();
            return new RoadmapService(context, aiMock.Object, gamificationService, loggerMock.Object);
        }

        [Fact]
        public async Task CompleteTopicAsync_GrantsXpMarksCompletedAndTriggersLevelUp()
        {
            using var context = CreateInMemoryDbContext();
            var user = new Users
            {
                Id = 1,
                UserName = "alice",
                Email = "alice@example.com",
                Password = "hash",
                TotalXp = 400,
                LevelNumber = 1,
                LevelTitle = "Estagiário III"
            };
            var profile = new UserTechProfile
            {
                RoadmapId = 10,
                IdUser = 1,
                Specialty = "Backend",
                Stack = ".NET",
                Language = "C#",
                RoadmapTopics = new List<RoadmapTopics>
                {
                    new()
                    {
                        IdTopic = 100,
                        RoadmapId = 10,
                        Title = "Fundamentos de C#",
                        Challenge = "Criar API REST",
                        PointsXpTotal = 150,
                        PercentProgress = 0,
                        IsCompleted = false
                    }
                }
            };

            context.AppUsers.Add(user);
            context.UserTechProfiles.Add(profile);
            await context.SaveChangesAsync();

            var service = CreateService(context);

            var response = await service.CompleteTopicAsync(topicId: 100, userId: 1);

            Assert.True(response.Sucesso);
            Assert.NotNull(response.Dados);
            Assert.Equal(100, response.Dados.TopicId);
            Assert.Equal(150, response.Dados.XpEarned);
            Assert.Equal(550, response.Dados.TotalXp);
            Assert.Equal(2, response.Dados.LevelNumber);
            Assert.Equal("Estagiário II", response.Dados.LevelTitle);
            Assert.True(response.Dados.LeveledUp);
            Assert.True(response.Dados.IsCompleted);

            var updatedTopic = await context.RoadmapTopics.FirstAsync(t => t.IdTopic == 100);
            Assert.True(updatedTopic.IsCompleted);
            Assert.Equal(100, updatedTopic.PercentProgress);

            var updatedUser = await context.AppUsers.FirstAsync(u => u.Id == 1);
            Assert.Equal(550, updatedUser.TotalXp);
            Assert.Equal(2, updatedUser.LevelNumber);
            Assert.Equal("Estagiário II", updatedUser.LevelTitle);

            var tx = await context.UserXpTransactions.SingleAsync(t => t.UserId == 1 && t.TopicId == 100);
            Assert.Equal(150, tx.XpAmount);
        }

        [Fact]
        public async Task CompleteTopicAsync_IsIdempotent_ReturnsZeroXpOnSecondCall()
        {
            using var context = CreateInMemoryDbContext();
            var user = new Users
            {
                Id = 1,
                UserName = "alice",
                Email = "alice@example.com",
                Password = "hash",
                TotalXp = 100,
                LevelNumber = 1,
                LevelTitle = "Estagiário III"
            };
            var profile = new UserTechProfile
            {
                RoadmapId = 10,
                IdUser = 1,
                Specialty = "Backend",
                Stack = ".NET",
                Language = "C#",
                RoadmapTopics = new List<RoadmapTopics>
                {
                    new()
                    {
                        IdTopic = 100,
                        RoadmapId = 10,
                        Title = "LINQ",
                        Challenge = "Consultas LINQ",
                        PointsXpTotal = 120,
                        PercentProgress = 0,
                        IsCompleted = false
                    }
                }
            };

            context.AppUsers.Add(user);
            context.UserTechProfiles.Add(profile);
            await context.SaveChangesAsync();

            var service = CreateService(context);

            var firstResponse = await service.CompleteTopicAsync(topicId: 100, userId: 1);
            var secondResponse = await service.CompleteTopicAsync(topicId: 100, userId: 1);

            Assert.True(firstResponse.Sucesso);
            Assert.Equal(120, firstResponse.Dados!.XpEarned);
            Assert.Equal(220, firstResponse.Dados.TotalXp);

            Assert.True(secondResponse.Sucesso);
            Assert.NotNull(secondResponse.Dados);
            Assert.Equal(0, secondResponse.Dados.XpEarned);
            Assert.Equal(220, secondResponse.Dados.TotalXp);
            Assert.False(secondResponse.Dados.LeveledUp);
            Assert.True(secondResponse.Dados.IsCompleted);

            Assert.Equal(1, await context.UserXpTransactions.CountAsync(t => t.UserId == 1 && t.TopicId == 100));
        }

        [Fact]
        public async Task CompleteTopicAsync_BlocksBolaIdor_WhenTopicBelongsToAnotherUser()
        {
            using var context = CreateInMemoryDbContext();
            var owner = new Users
            {
                Id = 1,
                UserName = "owner",
                Email = "owner@example.com",
                Password = "hash",
                TotalXp = 100,
                LevelNumber = 1,
                LevelTitle = "Estagiário III"
            };
            var attacker = new Users
            {
                Id = 2,
                UserName = "attacker",
                Email = "attacker@example.com",
                Password = "hash",
                TotalXp = 0,
                LevelNumber = 1,
                LevelTitle = "Estagiário III"
            };
            var profile = new UserTechProfile
            {
                RoadmapId = 10,
                IdUser = 1,
                Specialty = "Backend",
                Stack = ".NET",
                Language = "C#",
                RoadmapTopics = new List<RoadmapTopics>
                {
                    new()
                    {
                        IdTopic = 100,
                        RoadmapId = 10,
                        Title = "Segurança",
                        Challenge = "Proteger endpoints",
                        PointsXpTotal = 200,
                        PercentProgress = 0,
                        IsCompleted = false
                    }
                }
            };

            context.AppUsers.AddRange(owner, attacker);
            context.UserTechProfiles.Add(profile);
            await context.SaveChangesAsync();

            var service = CreateService(context);

            var response = await service.CompleteTopicAsync(topicId: 100, userId: 2);

            Assert.False(response.Sucesso);
            Assert.Contains("Acesso negado", response.Mensagem, StringComparison.OrdinalIgnoreCase);

            var topic = await context.RoadmapTopics.FirstAsync(t => t.IdTopic == 100);
            Assert.False(topic.IsCompleted);
            Assert.Equal(0, topic.PercentProgress);

            var attackerAfter = await context.AppUsers.FirstAsync(u => u.Id == 2);
            Assert.Equal(0, attackerAfter.TotalXp);
            Assert.Empty(context.UserXpTransactions);
        }

        [Fact]
        public async Task ControllerCompleteTopic_IgnoresHeaderSpoofing_AndRequiresJwtClaim()
        {
            var serviceMock = new Mock<IRoadmapService>();
            var controller = new RoadmapV1Controller(serviceMock.Object);

            var httpContext = new DefaultHttpContext();
            httpContext.Request.Headers["X-User-Id"] = "1";
            controller.ControllerContext = new ControllerContext
            {
                HttpContext = httpContext
            };

            var result = await controller.CompleteTopic(100, CancellationToken.None);

            var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
            Assert.Equal(StatusCodes.Status401Unauthorized, unauthorized.StatusCode);
            serviceMock.Verify(s => s.CompleteTopicAsync(It.IsAny<int>(), It.IsAny<int>(), It.IsAny<CancellationToken>()), Times.Never);
        }

        [Fact]
        public async Task ControllerCompleteTopic_UsesJwtSubClaimAndReturnsForbiddenOnBola()
        {
            var serviceMock = new Mock<IRoadmapService>();
            serviceMock.Setup(s => s.CompleteTopicAsync(100, 2, It.IsAny<CancellationToken>()))
                .ReturnsAsync(ApiResponse<CompleteTopicResponseV1Dto>.Erro("Acesso negado: o tópico não pertence ao usuário autenticado."));

            var controller = new RoadmapV1Controller(serviceMock.Object);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, "2")
            }, "TestAuth");

            var httpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(identity)
            };
            httpContext.Request.Headers["X-User-Id"] = "1";

            controller.ControllerContext = new ControllerContext
            {
                HttpContext = httpContext
            };

            var result = await controller.CompleteTopic(100, CancellationToken.None);

            var objectResult = Assert.IsType<ObjectResult>(result);
            Assert.Equal(StatusCodes.Status403Forbidden, objectResult.StatusCode);
            serviceMock.Verify(s => s.CompleteTopicAsync(100, 2, It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
