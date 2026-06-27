using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class VariantValue : BaseEntity
{
    public Guid VariantTypeId { get; private set; }
    public string Value { get; private set; }

    // Navigation
    public VariantType VariantType { get; private set; } = null!;
    public ICollection<ProductVariant> ProductVariants { get; private set; } = new List<ProductVariant>();

    private VariantValue() { }

    public VariantValue(Guid variantTypeId, string value)
    {
        VariantTypeId = variantTypeId;
        Value = value;
    }

    public void Update(string value)
    {
        Value = value;
        UpdatedDate = DateTime.UtcNow;
    }
}