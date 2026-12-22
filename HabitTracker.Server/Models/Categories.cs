using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HabitTracker.Server.Models
{
    public class Categories
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public int? UserId { get; set; }
    }
}