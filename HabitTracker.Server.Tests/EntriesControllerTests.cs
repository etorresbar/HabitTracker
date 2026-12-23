using HabitTracker.Server.Controllers;
using HabitTracker.Server.Models;
using HabitTracker.Server.Models.DTOs;
using HabitTracker.Server.Models.DTOs.Entries;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Server.Tests;

public class EntriesControllerTests : IDisposable
{
    // xUnit creates a new instance of this class per test, so every test gets a fresh database
    private readonly TestDb _db = new();
    public void Dispose() => _db.Dispose();

    private EntriesController ControllerFor(Users user) => new EntriesController(_db.NewContext()).AsUser(user.Id);

    private static async Task<PagedResult<EntryDto>> GetPage(EntriesController controller, EntryQueryDto query)
    {
        var result = await controller.Mine(query);
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        return Assert.IsType<PagedResult<EntryDto>>(ok.Value);
    }

    private static EntryQueryDto December() => new()
    {
        From = new DateOnly(2026, 12, 1),
        To = new DateOnly(2026, 12, 31)
    };

    [Fact]
    public async Task Mine_ReturnsOnlyTheCurrentUsersEntries()
    {
        var alice = _db.AddUser("alice");
        var bob = _db.AddUser("bob");
        var food = _db.AddCategory("Food");
        _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, 10), commerce: "Alice shop");
        _db.AddEntry(bob.Id, food.Id, new DateTime(2026, 12, 10), commerce: "Bob shop");

        var page = await GetPage(ControllerFor(alice), December());

        Assert.Single(page.Items);
        Assert.Equal("Alice shop", page.Items[0].Commerce);
    }

    [Fact]
    public async Task Mine_IncludesBothEndsOfTheDateRange_AndExcludesOutsideDates()
    {
        var alice = _db.AddUser("alice");
        var food = _db.AddCategory("Food");
        _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 11, 30), commerce: "Before");
        _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, 1), commerce: "First day");
        _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, 31), commerce: "Last day");
        _db.AddEntry(alice.Id, food.Id, new DateTime(2027, 1, 1), commerce: "After");

        var page = await GetPage(ControllerFor(alice), December());

        Assert.Equal(new[] { "First day", "Last day" }, page.Items.Select(i => i.Commerce).OrderBy(c => c));
    }

    [Fact]
    public async Task Mine_RejectsRangesLongerThanOneYear()
    {
        var alice = _db.AddUser("alice");

        var result = await ControllerFor(alice).Mine(new EntryQueryDto
        {
            From = new DateOnly(2025, 1, 1),
            To = new DateOnly(2026, 12, 31)
        });

        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task Mine_TotalsCoverTheWholeFilteredSet_NotJustThePage()
    {
        var alice = _db.AddUser("alice");
        var food = _db.AddCategory("Food");
        for (var i = 1; i <= 5; i++)
            _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, i), amount: 10);

        var query = December();
        query.PageSize = 2;
        var page = await GetPage(ControllerFor(alice), query);

        Assert.Equal(2, page.Items.Count);
        Assert.Equal(5, page.Total);
        Assert.Equal(50m, page.TotalAmount);
    }

    [Fact]
    public async Task Update_AnotherUsersEntry_ReturnsNotFound_AndChangesNothing()
    {
        var alice = _db.AddUser("alice");
        var bob = _db.AddUser("bob");
        var food = _db.AddCategory("Food");
        var entry = _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, 10), commerce: "Alice shop");

        var result = await ControllerFor(bob).Update(entry.Id, new CreateEntryDto
        {
            Commerce = "Hacked", Amount = 1, CategoryId = food.Id, Date = new DateTime(2026, 12, 10)
        });

        Assert.IsType<NotFoundResult>(result.Result);
        var stored = await _db.Context.Entries.AsNoTracking().SingleAsync(e => e.Id == entry.Id);
        Assert.Equal("Alice shop", stored.Commerce);
    }

    [Fact]
    public async Task Delete_AnotherUsersEntry_ReturnsNotFound_AndKeepsTheRow()
    {
        var alice = _db.AddUser("alice");
        var bob = _db.AddUser("bob");
        var food = _db.AddCategory("Food");
        var entry = _db.AddEntry(alice.Id, food.Id, new DateTime(2026, 12, 10));

        var result = await ControllerFor(bob).Delete(entry.Id);

        Assert.IsType<NotFoundResult>(result);
        Assert.True(await _db.Context.Entries.AnyAsync(e => e.Id == entry.Id));
    }

    [Fact]
    public async Task Create_WithAnotherUsersPrivateCategory_ReturnsBadRequest()
    {
        var alice = _db.AddUser("alice");
        var bob = _db.AddUser("bob");
        var bobsCategory = _db.AddCategory("Secret", bob.Id);

        var result = await ControllerFor(alice).Create(new CreateEntryDto
        {
            Commerce = "Shop", Amount = 10, CategoryId = bobsCategory.Id, Date = new DateTime(2026, 12, 10)
        });

        Assert.IsType<BadRequestObjectResult>(result.Result);
    }
}