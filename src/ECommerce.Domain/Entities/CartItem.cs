using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class CartItem : BaseEntity
{
    public Guid CartId { get; private set; }
    public Guid ProductVariantId { get; private set; }
    public int Quantity { get; private set; }

    // Navigation
    public Cart Cart { get; private set; } = null!;
    public ProductVariant ProductVariant { get; private set; } = null!;

    private CartItem() { }

    public CartItem(Guid cartId, Guid productVariantId, int quantity)
    {
        CartId = cartId;
        ProductVariantId = productVariantId;
        Quantity = quantity;
    }

    public void UpdateQuantity(int quantity)
    {
        Quantity = quantity;
        UpdatedDate = DateTime.UtcNow;
    }

    public void IncreaseQuantity(int amount)
    {
        Quantity += amount;
        UpdatedDate = DateTime.UtcNow;
    }
}