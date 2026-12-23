using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{
    public record LoginRequestDto(
    
        [Required] [EmailAddress] string Email,
        [Required] string Password
    );
}