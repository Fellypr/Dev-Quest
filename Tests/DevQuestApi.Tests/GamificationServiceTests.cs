using BackEnd.DTOs.v1;
using BackEnd.services;
using Xunit;

namespace DevQuestApi.Tests
{
    public class GamificationServiceTests
    {
        private readonly GamificationService _service = new();

        [Theory]
        [InlineData(-50,   1,  "Estagiário III", 500)]
        [InlineData(0,     1,  "Estagiário III", 500)]
        [InlineData(499,   1,  "Estagiário III", 500)]
        [InlineData(500,   2,  "Estagiário II",  1000)]
        [InlineData(1000,  3,  "Estagiário I",   2000)]
        [InlineData(2000,  4,  "Júnior III",     3000)]
        [InlineData(3500,  5,  "Júnior II",      4000)]
        [InlineData(4200,  6,  "Júnior I",       4500)]
        [InlineData(4500,  7,  "Pleno III",      6000)]
        [InlineData(6000,  8,  "Pleno II",       8000)]
        [InlineData(8000,  9,  "Pleno I",        10500)]
        [InlineData(10500, 10, "Sênior III",     13500)]
        [InlineData(13500, 11, "Sênior II",      17000)]
        [InlineData(17000, 12, "Sênior I",       null)]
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
        [InlineData(0,     1,  "Estagiário III", 200,  350)]
        [InlineData(1500,  3,  "Estagiário I",   350,  550)]
        [InlineData(3500,  5,  "Júnior II",      550,  800)]
        [InlineData(5000,  7,  "Pleno III",      800,  1050)]
        [InlineData(18000, 12, "Sênior I",       1500, 2000)]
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
