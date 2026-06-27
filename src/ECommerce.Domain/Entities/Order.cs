using ECommerce.Domain.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public sealed class Order : BaseEntity
{
    public string OrderNumber { get; private set; }
    public string UserId { get; private set; }
    public Guid? AddressId { get; private set; }
    public Guid? CouponId { get; private set; }
    public decimal SubTotal { get; private set; }
    public decimal? DiscountAmount { get; private set; }
    public decimal TotalAmount { get; private set; }
    public OrderStatus Status { get; private set; }
    public string? Note { get; private set; }

    // Navigation
    public Address? Address { get; private set; }
    public Coupon? Coupon { get; private set; }
    public ICollection<OrderItem> Items { get; private set; } = new List<OrderItem>();

    private Order() { }

    public Order(string orderNumber, string userId, Guid? addressId, Guid? couponId,
        decimal subTotal, decimal? discountAmount, decimal totalAmount, string? note)
    {
        OrderNumber = orderNumber;
        UserId = userId;
        AddressId = addressId;
        CouponId = couponId;
        SubTotal = subTotal;
        DiscountAmount = discountAmount;
        TotalAmount = totalAmount;
        Status = OrderStatus.Pending;
        Note = note;
    }

    public void UpdateStatus(OrderStatus status)
    {
        Status = status;
        UpdatedDate = DateTime.UtcNow;
    }
}