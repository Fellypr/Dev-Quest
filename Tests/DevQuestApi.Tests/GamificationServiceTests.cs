using BackEnd.DTOs.v1;
using BackEnd.services;
using Xunit;

namespace DevQuestApi.Tests
{
    public class GamificationServiceTests
    {
        private readonly GamificationService _service = new();

        [Theory]
        [InlineData(-50, 1, "Estagiário", 500)]
        [InlineData(0, 1, "Estagiário", 500)]
        [InlineData(499, 1, "Estagiário", 500)]
        [InlineData(500, 2, "Júnior I", 1500)]
        [InlineData(1499, 2, "Júnior I", 1500)]
        [InlineData(1500, 3, "Júnior II", 3000)]
        [InlineData(2500, 3, "Júnior II", 3000)]
        [InlineData(3000, 4, "Pleno", 6000)]
        [InlineData(6000, 5, "Sênior", null)]
        public void CalculateLevel_ReturnsExpectedTier(
            int totalXp,
            int expectedLevelNumber,
            string expectedLevelTitle,
            int? expectedNextMinXp)
        {
            var result = _service.CalculateLevel(totalXp);

            Assert.Equal(expectedLevelNumber, result.LevelNumber);
            Assert.Equal(expectedLevelTitle, result.LevelTitle);
            Assert.Equal(expectedNextMinXp, result.NextLevelMinXp);
        }

        [Theory]
        [InlineData(0, 1, "Estagiário", 300, 500)]
        [InlineData(2500, 3, "Júnior II", 500, 800)]
        [InlineData(3500, 4, "Pleno", 800, 1100)]
        [InlineData(7000, 5, "Sênior", 1100, 1500)]
        public void CalculateRoadmapXpBudget_ReturnsExpectedRange(
            int totalXp,
            int expectedLevelNumber,
            string expectedLevelTitle,
            int expectedMinBudget,
            int expectedMaxBudget)
        {
            var budget = _service.CalculateRoadmapXpBudget(totalXp);

            Assert.Equal(expectedLevelNumber, budget.LevelNumber);
            Assert.Equal(expectedLevelTitle, budget.LevelTitle);
            Assert.Equal(expectedMinBudget, budget.MinXpBudget);
            Assert.Equal(expectedMaxBudget, budget.MaxXpBudget);
        }

        [Fact]
        public void NormalizeTopicsXpToBudget_WhenSumExceedsMax_ScalesDownWithinBudget()
        {
            var topics = new List<AiTopicOutputDto>
            {
                new() { Title = "Tópico 1", PointsXpTotal = 400 },
                new() { Title = "Tópico 2", PointsXpTotal = 400 },
                new() { Title = "Tópico 3", PointsXpTotal = 400 }
            };

            var normalized = _service.NormalizeTopicsXpToBudget(topics, minXpBudget: 500, maxXpBudget: 800);

            var sum = normalized.Sum(t => t.PointsXpTotal);
            Assert.InRange(sum, 500, 800);
            Assert.All(normalized, t => Assert.True(t.PointsXpTotal > 0));
        }

        [Fact]
        public void NormalizeTopicsXpToBudget_WhenSumAlreadyWithinRange_KeepsValues()
        {
            var topics = new List<AiTopicOutputDto>
            {
                new() { Title = "Tópico 1", PointsXpTotal = 300 },
                new() { Title = "Tópico 2", PointsXpTotal = 350 }
            };

            var normalized = _service.NormalizeTopicsXpToBudget(topics, minXpBudget: 500, maxXpBudget: 800);

            Assert.Equal(650, normalized.Sum(t => t.PointsXpTotal));
        }
    }
}
