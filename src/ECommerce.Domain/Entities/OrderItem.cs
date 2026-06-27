using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

// Snapshot of product variant at order time - price changes must not affect old orders
public sealed class OrderItem : BaseEntity
{
    public Guid OrderId { get; private set; }
    public Guid ProductVariantId { get; private set; }
    public string ProductName { get; private set; }
    public string VariantSku { get; private set; }
    public string? VariantInfo { get; private set; }
    public decimal UnitPrice { get; private set; }
    public decimal? DiscountPrice { get; private set; }
    public int Quantity { get; private set; }
    public decimal TotalPrice { get; private set; }

    // Navigation
    public Order Order { get; private set; } = null!;
    public ProductVariant ProductVariant { get; private set; } = null!;

    private OrderItem() { }

    public OrderItem(Guid orderId, Guid productVariantId, string productName,
        string variantSku, string? variantInfo, decimal unitPrice,
        decimal? discountPrice, int quantity)
    {
        OrderId = orderId;
        ProductVariantId = productVariantId;
        ProductName = productName;
        VariantSku = variantSku;
        VariantInfo = variantInfo;
        UnitPrice = unitPrice;
        DiscountPrice = discountPrice;
        Quantity = quantity;
        TotalPrice = (discountPrice ?? unitPrice) * quantity;
    }
}