using HabitTracker.Server.Controllers;
using HabitTracker.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Server.Tests;

public class CategoriesControllerTests : IDisposable
{
    private readonly TestDb _db = new();
    public void Dispose() => _db.Dispose();

    private CategoriesController ControllerFor(Users user) => new CategoriesController(_db.NewContext()).AsUser(user.Id);

    [Fact]
    public async Task Delete_DefaultCategory_ReturnsNotFound()
    {
        var alice = _db.AddUser("alice");
        var defaultCategory = _db.AddCategory("Food");           // UserId = null means default

        var result = await ControllerFor(alice).Delete(defaultCategory.Id, null);

        Assert.IsType<NotFoundResult>(result);
        Assert.True(await _db.Context.Categories.AnyAsync(c => c.Id == defaultCategory.Id));
    }

    [Fact]
    public async Task Delete_CategoryInUse_WithoutReassign_ReturnsConflict()
    {
        var alice = _db.AddUser("alice");
        var mine = _db.AddCategory("Mine", alice.Id);
        _db.AddEntry(alice.Id, mine.Id, new DateTime(2026, 12, 10));

        var result = await ControllerFor(alice).Delete(mine.Id, null);

        Assert.IsType<ConflictObjectResult>(result);
        Assert.True(await _db.Context.Categories.AnyAsync(c => c.Id == mine.Id));
    }

    [Fact]
    public async Task Delete_CategoryInUse_WithReassign_MovesEntriesThenDeletes()
    {
        var alice = _db.AddUser("alice");
        var mine = _db.AddCategory("Mine", alice.Id);
        var food = _db.AddCategory("Food");
        var entry = _db.AddEntry(alice.Id, mine.Id, new DateTime(2026, 12, 10));

        var result = await ControllerFor(alice).Delete(mine.Id, food.Id);

        Assert.IsType<NoContentResult>(result);

        using var check = _db.NewContext();
        Assert.False(await check.Categories.AnyAsync(c => c.Id == mine.Id));
        var moved = await check.Entries.AsNoTracking().SingleAsync(e => e.Id == entry.Id);
        Assert.Equal(food.Id, moved.CategoryId);
    }
}