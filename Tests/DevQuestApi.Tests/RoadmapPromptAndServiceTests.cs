using System.Text.Json;
using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Models;
using BackEnd.Prompts;
using BackEnd.services;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace DevQuestApi.Tests
{
    public class RoadmapPromptAndServiceTests
    {
        private AppDbContext CreateInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
                .Options;

            return new AppDbContext(options);
        }

        [Fact]
        public void CreateMessages_IncludesRealLevelTotalXpAndBudget()
        {
            var messages = RoadmapPrompt.CreateMessages(
                specialty: "Backend",
                stack: ".NET",
                language: "C#",
                experienceLevel: "Júnior II",
                totalXp: 3500,
                minXpBudget: 550,
                maxXpBudget: 800,
                targetXpBudget: 675).ToList();

            Assert.Equal(2, messages.Count);
            var userMessage = messages[1].Content;

            Assert.Contains("Júnior II", userMessage);
            Assert.Contains("3500 XP acumulados", userMessage);
            Assert.Contains("entre 550 e 800 XP", userMessage);
            Assert.Contains("675 XP", userMessage);
        }

        [Fact]
        public async Task CreateRoadmapAsync_UsesUserTotalXpAndNormalizesTopicsWithinBudget()
        {
            using var context = CreateInMemoryDbContext();
            var aiMock = new Mock<IAiRequestService>();
            var loggerMock = new Mock<ILogger<RoadmapService>>();
            var gamificationService = new GamificationService();

            // Usuário Júnior II (3500 XP -> orçamento de 550 a 800 XP)
            context.AppUsers.Add(new Users
            {
                Id = 1,
                UserName = "devuser",
                Email = "dev@example.com",
                Password = "hash",
                TotalXp = 3500,
                LevelNumber = 5,
                LevelTitle = "Júnior II"
            });
            await context.SaveChangesAsync();

            // Simula a IA ignorando o teto e devolvendo 1500 XP no total
            var fakeAiOutput = new AiRoadmapOutputDto
            {
                Title = "Roadmap C# Avançado",
                Description = "Trilha backend",
                Topics = new List<AiTopicOutputDto>
                {
                    new() { Title = "Tópico 1", Challenge = "Desafio 1", PointsXpTotal = 500 },
                    new() { Title = "Tópico 2", Challenge = "Desafio 2", PointsXpTotal = 500 },
                    new() { Title = "Tópico 3", Challenge = "Desafio 3", PointsXpTotal = 500 }
                }
            };

            string? capturedUserPrompt = null;
            aiMock.Setup(a => a.RequestOpenRouterCompletion(It.IsAny<AiCompletionRequestV1Dto>(), It.IsAny<CancellationToken>()))
                .Callback<AiCompletionRequestV1Dto, CancellationToken>((req, _) =>
                {
                    capturedUserPrompt = req.Messages.Last().Content;
                })
                .ReturnsAsync(ApiResponse<string>.Ok(JsonSerializer.Serialize(fakeAiOutput)));

            var service = new RoadmapService(context, aiMock.Object, gamificationService, loggerMock.Object);

            // Mesmo que o request tente mandar "Sênior I", o backend deve usar o nível real do banco ("Júnior II")
            var request = new CreateRoadmapRequestV1Dto
            {
                Specialty = "Backend",
                Stack = ".NET",
                Language = "C#",
                ExperienceLevel = "Sênior I"
            };

            var response = await service.CreateRoadmapAsync(userId: 1, request);

            Assert.True(response.Sucesso);
            Assert.NotNull(response.Dados);
            Assert.Equal("Júnior II", response.Dados.ExperienceLevel);
            Assert.InRange(response.Dados.TotalXp, 550, 800);
            Assert.NotNull(capturedUserPrompt);
            Assert.Contains("Júnior II (3500 XP acumulados)", capturedUserPrompt);
        }
    }
}
