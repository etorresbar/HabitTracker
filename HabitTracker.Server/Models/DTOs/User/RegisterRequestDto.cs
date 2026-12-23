using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{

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
}
