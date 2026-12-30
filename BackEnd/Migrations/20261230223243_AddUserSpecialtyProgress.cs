using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace BackEnd.Migrations
{
    /// <inheritdoc />
    public partial class AddUserSpecialtyProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "SpecialtyProgressId",
                table: "UserXpTransactions",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SpecialtyProgressId",
                table: "UserTechProfiles",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "UserSpecialtyProgresses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    Specialty = table.Column<string>(type: "text", nullable: true),
                    SpecialtyKey = table.Column<string>(type: "text", nullable: true),
                    TotalXp = table.Column<int>(type: "integer", nullable: false),
                    LevelNumber = table.Column<int>(type: "integer", nullable: false),
                    LevelTitle = table.Column<string>(type: "text", nullable: true),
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
                name: "IX_UserXpTransactions_SpecialtyProgressId",
                table: "UserXpTransactions",
                column: "SpecialtyProgressId");

            migrationBuilder.CreateIndex(
                name: "IX_UserTechProfiles_SpecialtyProgressId",
                table: "UserTechProfiles",
                column: "SpecialtyProgressId");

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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_UserTechProfiles_UserSpecialtyProgresses_SpecialtyProgressId",
                table: "UserTechProfiles");

            migrationBuilder.DropForeignKey(
                name: "FK_UserXpTransactions_UserSpecialtyProgresses_SpecialtyProgres~",
                table: "UserXpTransactions");

            migrationBuilder.DropTable(
                name: "UserSpecialtyProgresses");

            migrationBuilder.DropIndex(
                name: "IX_UserXpTransactions_SpecialtyProgressId",
                table: "UserXpTransactions");

            migrationBuilder.DropIndex(
                name: "IX_UserTechProfiles_SpecialtyProgressId",
                table: "UserTechProfiles");

            migrationBuilder.DropColumn(
                name: "SpecialtyProgressId",
                table: "UserXpTransactions");

            migrationBuilder.DropColumn(
                name: "SpecialtyProgressId",
                table: "UserTechProfiles");
        }
    }
}
