using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Cart : BaseEntity
{
    public string UserId { get; private set; }

    // Navigation
    public ICollection<CartItem> Items { get; private set; } = new List<CartItem>();

    private Cart() { }

    public Cart(string userId)
    {
        UserId = userId;
    }

    public decimal GetTotalPrice()
    {
        return Items.Sum(x => x.ProductVariant.DiscountPrice ?? x.ProductVariant.Price * x.Quantity);
    }
}