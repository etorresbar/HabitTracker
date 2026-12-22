using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HabitTracker.Server.Migrations;

/// <inheritdoc />
public partial class _20261221054608_UniqueUserFields : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateIndex(
            name: "ix_users_email",
            table: "users",
            column: "email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "ix_users_username",
            table: "users",
            column: "username",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "ix_users_email",
            table: "users");

        migrationBuilder.DropIndex(
            name: "ix_users_username",
            table: "users");
    }
}
