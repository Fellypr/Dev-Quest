using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace BackEnd.Migrations
{
    /// <inheritdoc />
    public partial class AddUserXpAndTransactions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "LevelNumber",
                table: "AppUsers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "LevelTitle",
                table: "AppUsers",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TotalXp",
                table: "AppUsers",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "UserXpTransactions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    TopicId = table.Column<int>(type: "integer", nullable: false),
                    XpAmount = table.Column<int>(type: "integer", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserXpTransactions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserXpTransactions_AppUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AppUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserXpTransactions_RoadmapTopics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "RoadmapTopics",
                        principalColumn: "IdTopic",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserXpTransactions_TopicId",
                table: "UserXpTransactions",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_UserXpTransactions_UserId_TopicId",
                table: "UserXpTransactions",
                columns: new[] { "UserId", "TopicId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserXpTransactions");

            migrationBuilder.DropColumn(
                name: "LevelNumber",
                table: "AppUsers");

            migrationBuilder.DropColumn(
                name: "LevelTitle",
                table: "AppUsers");

            migrationBuilder.DropColumn(
                name: "TotalXp",
                table: "AppUsers");
        }
    }
}
