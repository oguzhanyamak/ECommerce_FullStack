using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class VariantType : BaseEntity
{
    public string Name { get; private set; }

    // Navigation
    public ICollection<VariantValue> Values { get; private set; } = new List<VariantValue>();

    private VariantType() { }

    public VariantType(string name)
    {
        Name = name;
    }

    public void Update(string name)
    {
        Name = name;
        UpdatedDate = DateTime.UtcNow;
    }
}