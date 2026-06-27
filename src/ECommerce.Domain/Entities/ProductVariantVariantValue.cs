namespace ECommerce.Domain.Entities;

public sealed class ProductVariantVariantValue
{
    public Guid ProductVariantId { get; private set; }
    public Guid VariantValueId { get; private set; }

    public ProductVariant ProductVariant { get; private set; } = null!;
    public VariantValue VariantValue { get; private set; } = null!;

    private ProductVariantVariantValue() { }

    public ProductVariantVariantValue(Guid productVariantId, Guid variantValueId)
    {
        ProductVariantId = productVariantId;
        VariantValueId = variantValueId;
    }
}