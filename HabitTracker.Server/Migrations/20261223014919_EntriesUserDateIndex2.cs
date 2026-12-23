using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HabitTracker.Server.Migrations;

/// <inheritdoc />
public partial class _20261223014919_EntriesUserDateIndex2 : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "ix_entries_user_id",
            table: "entries");

        migrationBuilder.CreateIndex(
            name: "ix_entries_user_id_date",
            table: "entries",
            columns: new[] { "user_id", "date" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "ix_entries_user_id_date",
            table: "entries");

        migrationBuilder.CreateIndex(
            name: "ix_entries_user_id",
            table: "entries",
            column: "user_id");
    }
}
