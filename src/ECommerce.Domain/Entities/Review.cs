using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Review : BaseEntity
{
    public Guid? ProductId { get; private set; }
    public string UserId { get; private set; }
    public int Rating { get; private set; }
    public string? Title { get; private set; }
    public string? Comment { get; private set; }
    public bool IsApproved { get; private set; }

    // Navigation
    public Product? Product { get; private set; }

    private Review() { }

    public Review(Guid productId, string userId, int rating, string? title, string? comment)
    {
        ProductId = productId;
        UserId = userId;
        Rating = rating;
        Title = title;
        Comment = comment;
        IsApproved = false;
    }

    public void Approve()
    {
        IsApproved = true;
        UpdatedDate = DateTime.UtcNow;
    }

    public void Update(int rating, string? title, string? comment)
    {
        Rating = rating;
        Title = title;
        Comment = comment;
        UpdatedDate = DateTime.UtcNow;
    }
}