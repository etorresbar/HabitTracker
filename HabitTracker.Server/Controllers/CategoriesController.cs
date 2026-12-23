using HabitTracker.Server.Data;
using HabitTracker.Server.Models;
using HabitTracker.Server.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace HabitTracker.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/categories")]
    public class CategoriesController(AppDbContext _context) : ApiControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<List<CategoryDto>>> GetAll()
        {
            var userId = GetUserId();

            var list = await _context.Categories
                .Where(c => c.UserId == null || c.UserId == userId)
                .OrderBy(c => c.Name)
                .Select(c => new CategoryDto(c.Id, c.Name, c.UserId == null))
                .ToListAsync();
            
            return Ok(list);
        }

        [HttpPost]
        public async Task<ActionResult<CategoryDto>> Create(CreateCategoryDto dto)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var name = dto.Name.Trim();
            var exists = await _context.Categories.AnyAsync(c => 
                c.Name == name && (c.UserId == null || c.UserId == userId));
            
            if (exists) return Conflict(new { message = "Category already exists."});
            
            var category = new Categories
            {
                Name = name,
                UserId = userId
            };
            
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
            
            return Ok(new 
            { 
                category.Id, 
                category.Name, 
                IsDefault = false
            });
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<CategoryDto>> Update(int id, CreateCategoryDto dto)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (category is null) return NotFound();
            
            category.Name = dto.Name;
            await _context.SaveChangesAsync();
            
            return Ok (new
            {
                category.Id, 
                category.Name, 
                IsDefault = false
            });
        }
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete (int id)
        {
            var userId = GetUserId();

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (category is null) return NotFound();

            if (await _context.Entries.AnyAsync(e => e.CategoryId == id))
                return Conflict(new { message = "This category has movements. Reassignm them first."});
            
            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}