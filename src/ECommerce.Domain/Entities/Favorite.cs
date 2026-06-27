using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Favorite : BaseEntity
{
    public Guid? ProductId { get; private set; }
    public string UserId { get; private set; }

    // Navigation
    public Product? Product { get; private set; }

    private Favorite() { }

    public Favorite(Guid productId, string userId)
    {
        ProductId = productId;
        UserId = userId;
    }
}