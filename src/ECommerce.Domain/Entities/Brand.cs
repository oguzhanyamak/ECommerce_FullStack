using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Brand : BaseEntity
{
    public string Name { get; private set; }
    public string Slug { get; private set; }
    public string? Description { get; private set; }
    public string? Logo { get; private set; }
    public bool IsActive { get; private set; }

    // Navigation
    public ICollection<Product> Products { get; private set; } = new List<Product>();

    private Brand() { }

    public Brand(string name, string slug, string? description, string? logo)
    {
        Name = name;
        Slug = slug;
        Description = description;
        Logo = logo;
        IsActive = true;
    }

    public void Update(string name, string slug, string? description, string? logo, bool isActive)
    {
        Name = name;
        Slug = slug;
        Description = description;
        Logo = logo;
        IsActive = isActive;
        UpdatedDate = DateTime.UtcNow;
    }
}