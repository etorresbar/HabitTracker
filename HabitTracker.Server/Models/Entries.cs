using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HabitTracker.Server.Models
{
    public class Entries
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int CategoryId { get; set; }
        public string Commerce { get; set; } = null!;
        public DateTime Date { get; set; }
        public decimal Amount { get; set; }
        public string? Notes { get; set; } = null!;
    }
}