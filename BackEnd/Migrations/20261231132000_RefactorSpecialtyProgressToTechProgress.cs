using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace BackEnd.Migrations
{
    /// <inheritdoc />
    public partial class RefactorSpecialtyProgressToTechProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserTechProfiles_UserSpecialtyProgresses_SpecialtyProgressId",
                table: "UserTechProfiles");

            migrationBuilder.DropForeignKey(
                name: "FK_UserXpTransactions_UserSpecialtyProgresses_SpecialtyProgres~",
                table: "UserXpTransactions");

            migrationBuilder.DropTable(
                name: "UserSpecialtyProgresses");

            migrationBuilder.RenameColumn(
                name: "SpecialtyProgressId",
                table: "UserXpTransactions",
                newName: "TechProgressId");

            migrationBuilder.RenameIndex(
                name: "IX_UserXpTransactions_SpecialtyProgressId",
                table: "UserXpTransactions",
                newName: "IX_UserXpTransactions_TechProgressId");

            migrationBuilder.RenameColumn(
                name: "SpecialtyProgressId",
                table: "UserTechProfiles",
                newName: "TechProgressId");

            migrationBuilder.RenameIndex(
                name: "IX_UserTechProfiles_SpecialtyProgressId",
                table: "UserTechProfiles",
                newName: "IX_UserTechProfiles_TechProgressId");

            migrationBuilder.CreateTable(
                name: "UserTechProgresses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    Stack = table.Column<string>(type: "text", nullable: true),
                    Language = table.Column<string>(type: "text", nullable: true),
                    Specialty = table.Column<string>(type: "text", nullable: true),
                    TechKey = table.Column<string>(type: "text", nullable: true),
                    TotalXp = table.Column<int>(type: "integer", nullable: false),
                    LevelNumber = table.Column<int>(type: "integer", nullable: false),
                    LevelTitle = table.Column<string>(type: "text", nullable: true),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserTechProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserTechProgresses_AppUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AppUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserTechProgresses_UserId_TechKey",
                table: "UserTechProgresses",
                columns: new[] { "UserId", "TechKey" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserTechProgresses_UserId_UpdatedAtUtc",
                table: "UserTechProgresses",
                columns: new[] { "UserId", "UpdatedAtUtc" });

            migrationBuilder.AddForeignKey(
                name: "FK_UserTechProfiles_UserTechProgresses_TechProgressId",
                table: "UserTechProfiles",
                column: "TechProgressId",
                principalTable: "UserTechProgresses",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_UserXpTransactions_UserTechProgresses_TechProgressId",
                table: "UserXpTransactions",
                column: "TechProgressId",
                principalTable: "UserTechProgresses",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserTechProfiles_UserTechProgresses_TechProgressId",
                table: "UserTechProfiles");

            migrationBuilder.DropForeignKey(
                name: "FK_UserXpTransactions_UserTechProgresses_TechProgressId",
                table: "UserXpTransactions");

            migrationBuilder.DropTable(
                name: "UserTechProgresses");

            migrationBuilder.RenameColumn(
                name: "TechProgressId",
                table: "UserXpTransactions",
                newName: "SpecialtyProgressId");

            migrationBuilder.RenameIndex(
                name: "IX_UserXpTransactions_TechProgressId",
                table: "UserXpTransactions",
                newName: "IX_UserXpTransactions_SpecialtyProgressId");

            migrationBuilder.RenameColumn(
                name: "TechProgressId",
                table: "UserTechProfiles",
                newName: "SpecialtyProgressId");

            migrationBuilder.RenameIndex(
                name: "IX_UserTechProfiles_TechProgressId",
                table: "UserTechProfiles",
                newName: "IX_UserTechProfiles_SpecialtyProgressId");

            migrationBuilder.CreateTable(
                name: "UserSpecialtyProgresses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    LevelNumber = table.Column<int>(type: "integer", nullable: false),
                    LevelTitle = table.Column<string>(type: "text", nullable: true),
                    Specialty = table.Column<string>(type: "text", nullable: true),
                    SpecialtyKey = table.Column<string>(type: "text", nullable: true),
                    TotalXp = table.Column<int>(type: "integer", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserSpecialtyProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserSpecialtyProgresses_AppUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AppUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserSpecialtyProgresses_UserId_SpecialtyKey",
                table: "UserSpecialtyProgresses",
                columns: new[] { "UserId", "SpecialtyKey" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_UserTechProfiles_UserSpecialtyProgresses_SpecialtyProgressId",
                table: "UserTechProfiles",
                column: "SpecialtyProgressId",
                principalTable: "UserSpecialtyProgresses",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_UserXpTransactions_UserSpecialtyProgresses_SpecialtyProgres~",
                table: "UserXpTransactions",
                column: "SpecialtyProgressId",
                principalTable: "UserSpecialtyProgresses",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
