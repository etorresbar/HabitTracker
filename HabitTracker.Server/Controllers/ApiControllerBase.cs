using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace HabitTracker.Server.Controllers
{
    public abstract class ApiControllerBase : ControllerBase
    {   
        protected int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            return int.TryParse(value, out var id) ? id : null;
        }
    }
}