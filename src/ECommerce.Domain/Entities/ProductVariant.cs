using ECommerce.Domain.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public sealed class ProductVariant : BaseEntity
{
    public Guid ProductId { get; private set; }
    public string Sku { get; private set; }
    public string? Barcode { get; private set; }
    public decimal Price { get; private set; }
    public decimal? DiscountPrice { get; private set; }
    public int Stock { get; private set; }
    public decimal? Weight { get; private set; }
    public string? Dimensions { get; private set; }
    public string? Image { get; private set; }
    public VariantStatus Status { get; private set; }

    // Navigation
    public Product? Product { get; private set; }
    public ICollection<VariantValue> VariantValues { get; private set; } = new List<VariantValue>();
    public ICollection<CartItem> CartItems { get; private set; } = new List<CartItem>();
    public ICollection<OrderItem> OrderItems { get; private set; } = new List<OrderItem>();

    private ProductVariant() { }

    public ProductVariant(Guid productId, string sku, decimal price, int stock)
    {
        ProductId = productId;
        Sku = sku;
        Price = price;
        Stock = stock;
        Status = VariantStatus.Active;
    }

    public void Update(string sku, string? barcode, decimal price, decimal? discountPrice,
        int stock, decimal? weight, string? dimensions, string? image, VariantStatus status)
    {
        Sku = sku;
        Barcode = barcode;
        Price = price;
        DiscountPrice = discountPrice;
        Stock = stock;
        Weight = weight;
        Dimensions = dimensions;
        Image = image;
        Status = status;
        UpdatedDate = DateTime.UtcNow;
    }

    public void UpdateStock(int quantity)
    {
        Stock = quantity;
        UpdatedDate = DateTime.UtcNow;
    }

    public void DecreaseStock(int quantity)
    {
        Stock -= quantity;
        UpdatedDate = DateTime.UtcNow;
    }

    public void IncreaseStock(int quantity)
    {
        Stock += quantity;
        UpdatedDate = DateTime.UtcNow;
    }
}