using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Models.DTOs
{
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
}