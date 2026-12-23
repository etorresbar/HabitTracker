using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using HabitTracker.Server.Models;
using HabitTracker.Server.Models.DTOs;
using HabitTracker.Server.Models.DTOs.Entries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HabitTracker.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class EntriesController : ControllerBase
    {
        private readonly Data.AppDbContext _context;

        public EntriesController(Data.AppDbContext context)
        {
            _context = context;
        }

        private int? GetUserId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            return int.TryParse(value, out var id) ? id : null;
        }

        //list of entries
        [HttpGet("mine")]
        public async Task<ActionResult<PagedResult<EntryDto>>> Mine([FromQuery] EntryQueryDto q)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            // defaults for current month
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var from = q.From ?? new DateOnly(today.Year, today.Month, 1);
            var to = q.To ?? from.AddMonths(1).AddDays(-1);

            if (to < from)
                return BadRequest(new { message = "The end date must be after the start date."});
            if (to.DayNumber - from.DayNumber > 365)
                return BadRequest(new { message = "The date range can't be longer than a year."});

            var page = Math.Max(1, q.Page);
            var pageSize = Math.Clamp(q.PageSize, 1, 100);

            var fromDt = DateTime.SpecifyKind(from.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc);
            var toExclusive = DateTime.SpecifyKind(to.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc);

            var query = _context.Entries
                .Where(e => e.UserId == userId && e.Date >= fromDt && e.Date < toExclusive);
            
            if (q.CategoryId is int categoryId)
                query = query.Where(e => e.CategoryId == categoryId);
            
            if (!string.IsNullOrWhiteSpace(q.Search))
            {
                var s = q.Search.Trim();
                query = query.Where(e => e.Commerce.ToLower().Contains(s) || (e.Notes != null && e.Notes.ToLower().Contains(s)));
            }

            // totals for the whole list
            var total = await query.CountAsync();
            var totalAmount = await query.SumAsync(e => (decimal?) e.Amount) ?? 0;

            var joined = query.Join(_context.Categories, e => e.CategoryId, c => c.Id,
                (e, c) => new { Entry = e, CategoryName = c.Name});

            var desc = q.SortDir.Equals("desc", StringComparison.OrdinalIgnoreCase);
            var ordered = (q.SortBy.ToLower(), desc) switch
            {
                ("amount", true)    => joined.OrderByDescending(x => x.Entry.Amount),
                ("amount", false)   => joined.OrderBy(x => x.Entry.Amount),
                ("commerce", true)  => joined.OrderByDescending(x => x.Entry.Commerce),
                ("commerce", false) => joined.OrderBy(x => x.Entry.Commerce),
                ("category", true)  => joined.OrderByDescending(x => x.CategoryName),
                ("category", false) => joined.OrderBy(x => x.CategoryName),
                (_, true)           => joined.OrderByDescending(x => x.Entry.Date),
                _                   => joined.OrderByDescending(x => x.Entry.Date)
            };

            var items = await ordered
                .ThenBy(x => x.Entry.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new EntryDto(
                    x.Entry.Id,
                    x.Entry.Commerce,
                    x.Entry.Amount,
                    x.Entry.CategoryId,
                    x.CategoryName,
                    x.Entry.Date,
                    x.Entry.Notes
                ))
                .ToListAsync();

            return Ok(new PagedResult<EntryDto>(items, total, page, pageSize, totalAmount));
        }
    
        //create new entry
        [HttpPost]
        public async Task<ActionResult<EntryDto>> Create(CreateEntryDto dto)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == dto.CategoryId && (c.UserId == dto.CategoryId || c.UserId == null));
            if (category is null) return BadRequest(new { message = "Category not found"});

            var entry = new Entries
            {
                UserId = userId.Value,
                CategoryId = dto.CategoryId,
                Commerce = dto.Commerce.Trim(),
                Amount = dto.Amount,
                Date = DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc),
                Notes = dto.Notes
            };

            _context.Entries.Add(entry);
            await _context.SaveChangesAsync();

            return Ok(new EntryDto(
                entry.Id, 
                entry.Commerce, 
                entry.Amount, 
                category.Id, 
                category.Name, 
                entry.Date, 
                entry.Notes
            ));
        }


        //edit entry
        [HttpPut("{id}")]
        public async Task<ActionResult<EntryDto>> Update(int id, CreateEntryDto dto)
        {
            var userId = GetUserId();

            if (userId is null) return Unauthorized();

            var entry = await _context.Entries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (entry is null) return NotFound();

            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == dto.CategoryId && (c.UserId == dto.CategoryId || c.UserId == null));
            if (category is null) return BadRequest(new { message = "Category not found"});

            entry.CategoryId = dto.CategoryId;
            entry.Commerce = dto.Commerce.Trim();
            entry.Amount = dto.Amount;
            entry.Date = DateTime.SpecifyKind(dto.Date.Date, DateTimeKind.Utc);
            entry.Notes = dto.Notes;

            await _context.SaveChangesAsync();
            return Ok(new EntryDto
            (
                entry.Id, 
                entry.Commerce, 
                entry.Amount, 
                category.Id,
                category.Name,
                entry.Date,
                entry.Notes
            ));
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete (int id)
        {
            var userId = GetUserId();
            if (userId is null) return Unauthorized();

            var entry = await _context.Entries.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (entry is null) return NotFound();

            _context.Entries.Remove(entry);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}