namespace HabitTracker.Server.Models.DTOs.Entries
{
    public class EntryQueryDto
    {
        public DateOnly? From { get; set; }
        public DateOnly? To { get; set; }
        public int? CategoryId { get; set; }
        public string? Search { get; set; }
        public string? SortBy { get; set; } = "date";
        public string? SortDir { get; set; } = "desc";
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }

    public record PagedResult<T>(List<T> Items, int Total, int Page, int PageSize, decimal TotalAmount);
}