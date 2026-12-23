using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HabitTracker.Server.Migrations;

/// <inheritdoc />
public partial class _20261223210903_CategoryForeignKeyRestrict : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "fk_entries_categories_category_id",
            table: "entries");

        migrationBuilder.AddForeignKey(
            name: "fk_entries_categories_category_id",
            table: "entries",
            column: "category_id",
            principalTable: "categories",
            principalColumn: "id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "fk_entries_categories_category_id",
            table: "entries");

        migrationBuilder.AddForeignKey(
            name: "fk_entries_categories_category_id",
            table: "entries",
            column: "category_id",
            principalTable: "categories",
            principalColumn: "id",
            onDelete: ReferentialAction.Cascade);
    }
}
