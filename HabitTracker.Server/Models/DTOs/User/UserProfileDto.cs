using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{
    public record UserProfileDto(
        int Id,
        string Username,
        string FirstName,
        string LastName,
        string Email,
        DateTime CreatedAd
    );
}