namespace HabitTracker.Server.Models.DTOs
{
    public record CategoryDto
    (
        int Id,
        string Name,
        bool IsDefault
    );
}