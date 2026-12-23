namespace HabitTracker.Server.Models.DTOs.Categories
{
    public record CategoryDetailDto 
    (
        int Id,
        string Name,
        bool IsDefault,
        int EntryCount
    );
}