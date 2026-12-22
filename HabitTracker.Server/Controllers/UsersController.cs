using Microsoft.AspNetCore.Mvc;
using HabitTracker.Server.Models;
using Microsoft.EntityFrameworkCore;
using HabitTracker.Server.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace HabitTracker.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly Data.AppDbContext _context;

        public UsersController(Data.AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<Users>>> GetUsers()
        {
            return Ok(await _context.Users.ToListAsync());
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<ActionResult<UserProfileDto>> Me()
        {
            var userId = GetUserId();

            if (userId is null) return Unauthorized();

            var user = await _context.Users
                .Where(u => u.Id == userId)
                .Select(u => new UserProfileDto(
                    u.Id,
                    u.Username,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    u.CreatedAt
                ))
                .FirstOrDefaultAsync();
            
            return user is null ? NotFound() : Ok(user);
        }

        private int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            return int.TryParse(value, out var id) ? id : null;
        }
    }
}