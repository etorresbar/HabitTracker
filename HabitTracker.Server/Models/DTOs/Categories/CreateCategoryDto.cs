using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{
    public class CreateCategoryDto
    {
        [Required, StringLength(50, MinimumLength = 2)]
        public string Name { get; set; } = "";
    }
}