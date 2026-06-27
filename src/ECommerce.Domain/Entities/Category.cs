using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Category : BaseEntity
{
    public Guid? ParentId { get; private set; }
    public string Name { get; private set; }
    public string Slug { get; private set; }
    public int DisplayOrder { get; private set; }
    public string? Image { get; private set; }
    public bool IsActive { get; private set; }

    // Navigation
    public Category? Parent { get; private set; }
    public ICollection<Category> Children { get; private set; } = new List<Category>();
    public ICollection<Product> Products { get; private set; } = new List<Product>();

    private Category() { }

    public Category(string name, string slug, int displayOrder, string? image, Guid? parentId = null)
    {
        Name = name;
        Slug = slug;
        DisplayOrder = displayOrder;
        Image = image;
        ParentId = parentId;
        IsActive = true;
    }

    public void Update(string name, string slug, int displayOrder, string? image, bool isActive)
    {
        Name = name;
        Slug = slug;
        DisplayOrder = displayOrder;
        Image = image;
        IsActive = isActive;
        UpdatedDate = DateTime.UtcNow;
    }

    public void SetParent(Guid? parentId)
    {
        ParentId = parentId;
        UpdatedDate = DateTime.UtcNow;
    }
}