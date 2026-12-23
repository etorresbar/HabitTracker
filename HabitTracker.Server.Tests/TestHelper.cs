using System.Security.Claims;
using HabitTracker.Server.Data;
using HabitTracker.Server.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Server.Tests;

public sealed class TestDb : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    public AppDbContext Context { get; }

    public AppDbContext NewContext() =>
        new (new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);

    public TestDb()
    {
        _connection.Open();   // an in-memory SQLite database lives only as long as its connection
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
        Context = new AppDbContext(options);
        Context.Database.EnsureCreated();
    }

    public Users AddUser(string name)
    {
        var user = new Users
        {
            Username = name, FirstName = name, LastName = "Test",
            Email = $"{name}@test.com", PasswordHash = "x", CreatedAt = DateTime.UtcNow
        };
        Context.Users.Add(user);
        Context.SaveChanges();
        return user;
    }

    public Categories AddCategory(string name, int? userId = null)
    {
        var category = new Categories { Name = name, UserId = userId };
        Context.Categories.Add(category);
        Context.SaveChanges();
        return category;
    }

    public Entries AddEntry(int userId, int categoryId, DateTime date, decimal amount = 100, string commerce = "Shop")
    {
        var entry = new Entries
        {
            UserId = userId, CategoryId = categoryId, Commerce = commerce,
            Amount = amount, Date = DateTime.SpecifyKind(date, DateTimeKind.Utc)
        };
        Context.Entries.Add(entry);
        Context.SaveChanges();
        return entry;
    }

    public void Dispose()
    {
        Context.Dispose();
        _connection.Dispose();
    }
}

public static class ControllerExtensions
{
    // makes the controller behave as if this user's JWT had been validated
    public static T AsUser<T>(this T controller, int userId) where T : ControllerBase
    {
        var identity = new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.NameIdentifier, userId.ToString()) }, "test");

        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(identity) }
        };
        return controller;
    }
}