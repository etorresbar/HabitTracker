namespace HabitTracker.Server.Models.DTOs
{
    public record EntryDto(
        int Id,
        string Commerce,
        decimal Amount, 
        int CategoryId,
        string Category,
        DateTime Date,
        string? Notes
    );
}
