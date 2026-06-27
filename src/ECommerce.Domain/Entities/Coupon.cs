using ECommerce.Domain.Common;

namespace ECommerce.Domain.Entities;

public sealed class Coupon : BaseEntity
{
    public string Code { get; private set; }
    public string? Description { get; private set; }
    public decimal? DiscountAmount { get; private set; }
    public decimal? DiscountPercent { get; private set; }
    public decimal? MinPurchase { get; private set; }
    public int? MaxUsage { get; private set; }
    public int UsedCount { get; private set; }
    public DateTime? ValidFrom { get; private set; }
    public DateTime? ValidTo { get; private set; }
    public bool IsActive { get; private set; }

    // Navigation
    public ICollection<Order> Orders { get; private set; } = new List<Order>();

    private Coupon() { }

    public Coupon(string code, decimal? discountAmount, decimal? discountPercent,
        decimal? minPurchase, int? maxUsage, DateTime? validFrom, DateTime? validTo)
    {
        Code = code;
        DiscountAmount = discountAmount;
        DiscountPercent = discountPercent;
        MinPurchase = minPurchase;
        MaxUsage = maxUsage;
        ValidFrom = validFrom;
        ValidTo = validTo;
        IsActive = true;
        UsedCount = 0;
    }

    public bool IsValid()
    {
        if (!IsActive) return false;
        if (MaxUsage.HasValue && UsedCount >= MaxUsage.Value) return false;
        if (ValidFrom.HasValue && DateTime.UtcNow < ValidFrom.Value) return false;
        if (ValidTo.HasValue && DateTime.UtcNow > ValidTo.Value) return false;
        return true;
    }

    public void Use()
    {
        UsedCount++;
    }

    public void Update(string code, string? description, decimal? discountAmount,
        decimal? discountPercent, decimal? minPurchase, int? maxUsage,
        DateTime? validFrom, DateTime? validTo, bool isActive)
    {
        Code = code;
        Description = description;
        DiscountAmount = discountAmount;
        DiscountPercent = discountPercent;
        MinPurchase = minPurchase;
        MaxUsage = maxUsage;
        ValidFrom = validFrom;
        ValidTo = validTo;
        IsActive = isActive;
        UpdatedDate = DateTime.UtcNow;
    }
}