using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HabitTracker.Server.Migrations;

/// <inheritdoc />
public partial class _20261231145059_SeedDefaultCategories : Migration
{
    private static readonly string[] Defaults =
    {
        "Groceries",
        "Transport",
        "Services",
        "Entertainment",
        "Health",
        "Shopping",
        "Home",
        "Other" 
    };

    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {  
        foreach (var name in Defaults)
        {
            migrationBuilder.Sql($@"
                INSERT INTO categories (name, user_id)
                SELECT '{name}', NULL
                WHERE NOT EXISTS (
                SELECT 1 FROM categories WHERE name = '{name}' AND user_id IS NULL);");
        }        
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        foreach (var name in Defaults)
        {
            migrationBuilder.Sql($@"
                DELETE FROM categories 
                WHERE name = '{name}' AND user_id IS NULL 
                AND NOT EXISTS (SELECT 1 FROM entries WHERE entries.category_id = categories.id);");
        }
    }
}
