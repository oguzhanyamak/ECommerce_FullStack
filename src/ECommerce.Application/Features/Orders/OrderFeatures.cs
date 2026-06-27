using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Orders;

public sealed record OrderItemDto(
    Guid Id, Guid ProductVariantId, string ProductName, string VariantSku, int Quantity, decimal TotalPrice);

public sealed record OrderDto(
    Guid Id, string OrderNumber, string UserId, OrderStatus Status,
    decimal SubTotal, decimal? DiscountAmount, decimal TotalAmount, IReadOnlyList<OrderItemDto> Items);

public sealed record GetOrdersQuery(string? UserId) : IRequest<IReadOnlyList<OrderDto>>;

public sealed class GetOrdersQueryHandler : IRequestHandler<GetOrdersQuery, IReadOnlyList<OrderDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public GetOrdersQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<OrderDto>> Handle(GetOrdersQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Orders.NotDeleted().AsQueryable();

        if (_currentUser.IsInRole(Roles.Admin) || _currentUser.IsInRole(Roles.Manager))
        {
            if (!string.IsNullOrWhiteSpace(request.UserId))
                query = query.Where(o => o.UserId == request.UserId);
        }
        else
        {
            var userId = _currentUser.UserId ?? throw new ForbiddenException();
            query = query.Where(o => o.UserId == userId);
        }

        var orders = await query
            .Include(o => o.Items)
            .OrderByDescending(o => o.CreatedDate)
            .ToListAsync(cancellationToken);

        return orders.Select(MapOrder).ToList();
    }

    internal static OrderDto MapOrder(Order order) => new(
        order.Id,
        order.OrderNumber,
        order.UserId,
        order.Status,
        order.SubTotal,
        order.DiscountAmount,
        order.TotalAmount,
        order.Items.Where(i => !i.IsDeleted).Select(i =>
            new OrderItemDto(i.Id, i.ProductVariantId, i.ProductName, i.VariantSku, i.Quantity, i.TotalPrice)).ToList());
}

public sealed record GetOrderByIdQuery(Guid Id) : IRequest<OrderDto>;

public sealed class GetOrderByIdQueryHandler : IRequestHandler<GetOrderByIdQuery, OrderDto>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public GetOrderByIdQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<OrderDto> Handle(GetOrderByIdQuery request, CancellationToken cancellationToken)
    {
        var order = await _context.Orders.NotDeleted()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Order), request.Id);

        if (!_currentUser.IsInRole(Roles.Admin) && !_currentUser.IsInRole(Roles.Manager) && order.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        return GetOrdersQueryHandler.MapOrder(order);
    }
}

public sealed record CreateOrderCommand(Guid? AddressId, Guid? CouponId, string? Note) : IRequest<Guid>;

public sealed class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public CreateOrderCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        var cart = await _context.Carts.NotDeleted()
            .Include(c => c.Items)
            .ThenInclude(i => i.ProductVariant)
            .ThenInclude(v => v!.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken)
            ?? throw new InvalidOperationException("Cart is empty.");

        var cartItems = cart.Items.Where(i => !i.IsDeleted).ToList();
        if (cartItems.Count == 0)
            throw new InvalidOperationException("Cart is empty.");

        decimal subTotal = 0;
        foreach (var item in cartItems)
        {
            if (item.ProductVariant.Stock < item.Quantity)
                throw new InvalidOperationException($"Insufficient stock for SKU {item.ProductVariant.Sku}.");

            var unitPrice = item.ProductVariant.DiscountPrice ?? item.ProductVariant.Price;
            subTotal += unitPrice * item.Quantity;
        }

        decimal? discountAmount = null;
        Coupon? coupon = null;
        if (request.CouponId.HasValue)
        {
            coupon = await _context.Coupons.NotDeleted()
                .FirstOrDefaultAsync(c => c.Id == request.CouponId, cancellationToken)
                ?? throw new NotFoundException(nameof(Coupon), request.CouponId.Value);

            if (!coupon.IsValid() || (coupon.MinPurchase.HasValue && subTotal < coupon.MinPurchase))
                throw new InvalidOperationException("Coupon is not valid.");

            discountAmount = coupon.DiscountAmount ?? (coupon.DiscountPercent.HasValue
                ? subTotal * coupon.DiscountPercent.Value / 100
                : 0);
        }

        var total = subTotal - (discountAmount ?? 0);
        var orderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpperInvariant()}";

        var order = new Order(orderNumber, userId, request.AddressId, request.CouponId,
            subTotal, discountAmount, total, request.Note);
        _context.Orders.Add(order);

        foreach (var item in cartItems)
        {
            var variant = item.ProductVariant;
            var unitPrice = variant.DiscountPrice ?? variant.Price;
            var orderItem = new OrderItem(
                order.Id,
                variant.Id,
                variant.Product?.Name ?? "Product",
                variant.Sku,
                null,
                unitPrice,
                variant.DiscountPrice,
                item.Quantity);

            _context.OrderItems.Add(orderItem);
            variant.DecreaseStock(item.Quantity);
            item.SoftDelete();
        }

        coupon?.Use();
        await _context.SaveChangesAsync(cancellationToken);
        return order.Id;
    }
}

public sealed record UpdateOrderStatusCommand(Guid Id, OrderStatus Status) : IRequest;

public sealed class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateOrderStatusCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateOrderStatusCommand request, CancellationToken cancellationToken)
    {
        var order = await _context.Orders.NotDeleted()
            .FirstOrDefaultAsync(o => o.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Order), request.Id);

        order.UpdateStatus(request.Status);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record CancelOrderCommand(Guid Id) : IRequest;

public sealed class CancelOrderCommandHandler : IRequestHandler<CancelOrderCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public CancelOrderCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(CancelOrderCommand request, CancellationToken cancellationToken)
    {
        var order = await _context.Orders.NotDeleted()
            .FirstOrDefaultAsync(o => o.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Order), request.Id);

        var isStaff = _currentUser.IsInRole(Roles.Admin) || _currentUser.IsInRole(Roles.Manager);
        if (!isStaff && order.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        order.UpdateStatus(OrderStatus.Cancelled);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
