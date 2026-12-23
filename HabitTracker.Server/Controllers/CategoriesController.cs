using HabitTracker.Server.Data;
using HabitTracker.Server.Models;
using HabitTracker.Server.Models.DTOs;
using HabitTracker.Server.Models.DTOs.Categories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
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
            
            return Ok(new CategoryDto
            (
                category.Id, 
                category.Name, 
                false
            ));
        }

        [HttpGet("manage")]
        public async Task<ActionResult<List<CategoryDetailDto>>> Manage ()
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var list = await _context.Categories
                .Where(c => c.UserId == null || c.UserId == userId)
                .OrderBy(c => c.Name)
                .Select(c => new CategoryDetailDto(
                    c.Id,
                    c.Name,
                    c.UserId == null,
                    _context.Entries.Count(e => e.CategoryId == c.Id && e.UserId == userId)))
                .ToListAsync();
            
            return Ok(list);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<CategoryDto>> Rename(int id, CreateCategoryDto dto)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (category is null) return NotFound();
            
            var name = dto.Name.Trim();
            var exists = await _context.Categories.AnyAsync(c =>
                c.Id != id 
                && c.Name.ToLower() == name.ToLower() 
                && (c.UserId == null || c.UserId == userId));
            
            if (exists) return Conflict (new { message = "That category already exists."});
            category.Name = name;
            await _context.SaveChangesAsync();
            
            return Ok (new CategoryDto
            (
                category.Id, 
                category.Name, 
                false
            ));
        }
        
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete (int id, [FromQuery] int? reassignTo)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);
            if (category is null) return NotFound();

            await using var tx = await _context.Database.BeginTransactionAsync();

            var inUse = await _context.Entries.CountAsync(e => e.CategoryId == id);
            if (inUse > 0)
            {
                if (reassignTo is null)
                    return Conflict (new { message = $"This category has {inUse} movements. Choose a category to move them to.", entryCount = inUse});
                
                if (reassignTo == id)
                    return BadRequest(new { message = "Choose a different category." });

                var targetOk = await _context.Categories.AnyAsync(c => 
                    c.Id == reassignTo && (c.UserId == null || c.UserId == userId));
                
                if (!targetOk) 
                    return BadRequest(new { message = "Target category not found."});
                
                await _context.Entries
                    .Where(e => e.CategoryId == id)
                    .ExecuteUpdateAsync(s => s.SetProperty(e => e.CategoryId, reassignTo.Value));
            }

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();
            await tx.CommitAsync();
            return NoContent();
        }
    }
}