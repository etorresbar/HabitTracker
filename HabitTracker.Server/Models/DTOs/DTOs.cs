using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{

    public record NewUserDto(
        [Required] string Username,
        [Required] string FirstName,
        [Required] string LastName,
        [Required] [EmailAddress] string Email,
        [Required] string Password
    );

    public class RegisterRequestDto
    {
        [Required, StringLength(50, MinimumLength = 3)]
        public string Username { get; set;} = "";
        
        [Required, StringLength(50)]
        public string FirstName { get; set; } = "";

        [Required, StringLength(50)]
        public string LastName { get; set; } = "";

        [Required, EmailAddress]
        public string Email { get; set; } = "";

        [Required, MinLength(8)]
        public string Password { get; set; } = "";
    }


    public record LoginRequestDto(
    
        [Required] [EmailAddress] string Email,
        [Required] string Password
    );

    public record UserProfileDto(
        int Id,
        string Username,
        string FirstName,
        string LastName,
        string Email,
        DateTime CreatedAd
    );

    public record EntryDto(
        int Id,
        string Commerce,
        decimal Amount, 
        int CategoryId,
        string Category,
        DateTime Date,
        string? Notes
    );

    public class CreateEntryDto
    {
        [Required, StringLength(100)]
        public string Commerce { get; set; } = "";
        [Range(0.01, 999999999)]
        public decimal Amount { get; set; }
        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }
        [Required]
        public DateTime Date { get; set; }
        [StringLength(500)]
        public string? Notes { get; set; } 
    }

    public record CategoryDto
    (
        int Id,
        string Name,
        bool IsDefault
    );

    public class CreateCategoryDto
    {
        [Required, StringLength(50, MinimumLength = 2)]
        public string Name { get; set; } = "";
    }
}