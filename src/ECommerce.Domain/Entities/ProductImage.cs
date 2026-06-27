using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class ProductImage : BaseEntity
{
    public Guid? ProductId { get; private set; }
    public string Url { get; private set; }
    public string? AltText { get; private set; }
    public int DisplayOrder { get; private set; }
    public bool IsMain { get; private set; }

    // Navigation
    public Product? Product { get; private set; }

    private ProductImage() { }

    public ProductImage(Guid productId, string url, string? altText, int displayOrder, bool isMain)
    {
        ProductId = productId;
        Url = url;
        AltText = altText;
        DisplayOrder = displayOrder;
        IsMain = isMain;
    }

    public void SetAsMain()
    {
        IsMain = true;
        UpdatedDate = DateTime.UtcNow;
    }

    public void Update(string url, string? altText, int displayOrder, bool isMain)
    {
        Url = url;
        AltText = altText;
        DisplayOrder = displayOrder;
        IsMain = isMain;
        UpdatedDate = DateTime.UtcNow;
    }
}