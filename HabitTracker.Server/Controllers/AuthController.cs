using HabitTracker.Server.Data;
using HabitTracker.Server.Models;
using HabitTracker.Server.Models.DTOs;
using HabitTracker.Server.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Server.Controllers
{

    [ApiController]
    [Route("api/auth")]
    public class AuthController(AppDbContext _context, TokenService tokens) : Controller
    {
        [HttpPost("register")]
        public async Task<IActionResult> RegisterNewUser(RegisterRequestDto newUser)
        {
            if (await _context.Users.AnyAsync(u => u.Email == newUser.Email))
                return Conflict(new { message = "Email already registered"});

            if (await _context.Users.AnyAsync(u => u.Username == newUser.Username))
                return Conflict(new { message = "Username already taken"});    

            var user = new Users
            {
                Username = newUser.Username,
                FirstName = newUser.FirstName,
                LastName = newUser.LastName,
                Email = newUser.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(newUser.Password)
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new {token = tokens.CreateToken(user )});
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequestDto login)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == login.Email);

            if (user is null || !BCrypt.Net.BCrypt.Verify(login.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid email or password"});

            return Ok(new {token = tokens.CreateToken(user)});
        }

        [Authorize]
        [HttpGet("me")]
        public IActionResult Me() => Ok (new
        {
            id = User.FindFirst("sub")?.Value,
            name = User.Identity?.Name
        }); 
    }   
}