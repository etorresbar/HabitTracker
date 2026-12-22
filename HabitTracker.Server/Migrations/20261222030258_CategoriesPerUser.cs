using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HabitTracker.Server.Migrations;

/// <inheritdoc />
public partial class _20261222030258_CategoriesPerUser : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "created_at",
            table: "categories");

        migrationBuilder.AlterColumn<DateTime>(
            name: "created_at",
            table: "users",
            type: "timestamp with time zone",
            nullable: false,
            oldClrType: typeof(DateTime),
            oldType: "timestamp with time zone",
            oldDefaultValueSql: "NOW()");

        migrationBuilder.AlterColumn<string>(
            name: "notes",
            table: "entries",
            type: "text",
            nullable: true,
            oldClrType: typeof(string),
            oldType: "text");

        migrationBuilder.AddColumn<int>(
            name: "user_id",
            table: "categories",
            type: "integer",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "ix_categories_user_id_name",
            table: "categories",
            columns: new[] { "user_id", "name" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "ix_categories_user_id_name",
            table: "categories");

        migrationBuilder.DropColumn(
            name: "user_id",
            table: "categories");

        migrationBuilder.AlterColumn<DateTime>(
            name: "created_at",
            table: "users",
            type: "timestamp with time zone",
            nullable: false,
            defaultValueSql: "NOW()",
            oldClrType: typeof(DateTime),
            oldType: "timestamp with time zone");

        migrationBuilder.AlterColumn<string>(
            name: "notes",
            table: "entries",
            type: "text",
            nullable: false,
            defaultValue: "",
            oldClrType: typeof(string),
            oldType: "text",
            oldNullable: true);

        migrationBuilder.AddColumn<DateTime>(
            name: "created_at",
            table: "categories",
            type: "timestamp with time zone",
            nullable: false,
            defaultValueSql: "NOW()");
    }
}
