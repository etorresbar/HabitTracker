using HabitTracker.Server.Models;

namespace HabitTracker.Server.Services
{
    public interface IAuthService
    {
        Task<Users?> ValidateUserAsync(string email, string Password );
    }
}