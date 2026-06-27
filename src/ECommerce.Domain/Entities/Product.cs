using ECommerce.Domain.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public sealed class Product : BaseEntity
{
    public string Name { get; private set; }
    public string Slug { get; private set; }
    public string Description { get; private set; }
    public string? ShortDescription { get; private set; }
    public Guid BrandId { get; private set; }
    public Guid CategoryId { get; private set; }
    public string? MetaTitle { get; private set; }
    public string? MetaDescription { get; private set; }
    public string? MetaKeywords { get; private set; }
    public ProductStatus Status { get; private set; }

    // Navigation
    public Brand Brand { get; private set; } = null!;
    public Category Category { get; private set; } = null!;
    public ICollection<ProductImage> Images { get; private set; } = new List<ProductImage>();
    public ICollection<ProductVariant> Variants { get; private set; } = new List<ProductVariant>();
    public ICollection<Review> Reviews { get; private set; } = new List<Review>();
    public ICollection<Favorite> Favorites { get; private set; } = new List<Favorite>();

    private Product() { }

    public Product(string name, string slug, string description, Guid brandId, Guid categoryId)
    {
        Name = name;
        Slug = slug;
        Description = description;
        BrandId = brandId;
        CategoryId = categoryId;
        Status = ProductStatus.Draft;
    }

    public void Update(string name, string slug, string description, string? shortDescription,
        Guid brandId, Guid categoryId, ProductStatus status)
    {
        Name = name;
        Slug = slug;
        Description = description;
        ShortDescription = shortDescription;
        BrandId = brandId;
        CategoryId = categoryId;
        Status = status;
        UpdatedDate = DateTime.UtcNow;
    }

    public void UpdateSeo(string? metaTitle, string? metaDescription, string? metaKeywords)
    {
        MetaTitle = metaTitle;
        MetaDescription = metaDescription;
        MetaKeywords = metaKeywords;
        UpdatedDate = DateTime.UtcNow;
    }

    public void SetStatus(ProductStatus status)
    {
        Status = status;
        UpdatedDate = DateTime.UtcNow;
    }
}