using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using HabitTracker.Server.Models;
using Microsoft.IdentityModel.Tokens;

namespace HabitTracker.Server.Services
{
    public class TokenService(IConfiguration configuration)
    {
        public string CreateToken(Users user)
        {
            var key = new SymmetricSecurityKey(Convert.FromBase64String(configuration["Jwt:key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new []
            {
              new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
              new Claim(JwtRegisteredClaimNames.Email, user.Email),
              new Claim(ClaimTypes.Name, user.Username),  
            };

            var token = new JwtSecurityToken(
                issuer: configuration["Jwt:Issuer"],
                audience: configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(int.Parse(configuration["Jwt:ExpiresMinutes"]!)),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}