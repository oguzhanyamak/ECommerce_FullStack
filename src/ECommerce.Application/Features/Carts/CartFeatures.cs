using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Carts;

public sealed record CartItemDto(Guid Id, Guid ProductVariantId, int Quantity, decimal UnitPrice, decimal LineTotal);

public sealed record CartDto(Guid Id, string UserId, IReadOnlyList<CartItemDto> Items, decimal Total);

public sealed record GetMyCartQuery : IRequest<CartDto>;

public sealed class GetMyCartQueryHandler : IRequestHandler<GetMyCartQuery, CartDto>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public GetMyCartQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<CartDto> Handle(GetMyCartQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();
        var cart = await _context.Carts.NotDeleted()
            .Include(c => c.Items)
            .ThenInclude(i => i.ProductVariant)
            .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

        if (cart is null)
        {
            cart = new Cart(userId);
            _context.Carts.Add(cart);
            await _context.SaveChangesAsync(cancellationToken);
        }

        var items = cart.Items
            .Where(i => !i.IsDeleted)
            .Select(i =>
            {
                var price = i.ProductVariant.DiscountPrice ?? i.ProductVariant.Price;
                return new CartItemDto(i.Id, i.ProductVariantId, i.Quantity, price, price * i.Quantity);
            })
            .ToList();

        return new CartDto(cart.Id, cart.UserId, items, items.Sum(x => x.LineTotal));
    }
}

public sealed record AddCartItemCommand(Guid ProductVariantId, int Quantity) : IRequest<Guid>;

public sealed class AddCartItemCommandValidator : AbstractValidator<AddCartItemCommand>
{
    public AddCartItemCommandValidator() => RuleFor(x => x.Quantity).GreaterThan(0);
}

public sealed class AddCartItemCommandHandler : IRequestHandler<AddCartItemCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public AddCartItemCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(AddCartItemCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        var variant = await _context.ProductVariants.NotDeleted()
            .FirstOrDefaultAsync(v => v.Id == request.ProductVariantId, cancellationToken)
            ?? throw new NotFoundException(nameof(ProductVariant), request.ProductVariantId);

        if (variant.Stock < request.Quantity)
            throw new InvalidOperationException("Insufficient stock.");

        var cart = await _context.Carts.NotDeleted()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);

        if (cart is null)
        {
            cart = new Cart(userId);
            _context.Carts.Add(cart);
            await _context.SaveChangesAsync(cancellationToken);
        }

        var existing = cart.Items.FirstOrDefault(i => !i.IsDeleted && i.ProductVariantId == request.ProductVariantId);
        if (existing is not null)
        {
            existing.IncreaseQuantity(request.Quantity);
            await _context.SaveChangesAsync(cancellationToken);
            return existing.Id;
        }

        var item = new CartItem(cart.Id, request.ProductVariantId, request.Quantity);
        _context.CartItems.Add(item);
        await _context.SaveChangesAsync(cancellationToken);
        return item.Id;
    }
}

public sealed record UpdateCartItemCommand(Guid Id, int Quantity) : IRequest;

public sealed class UpdateCartItemCommandHandler : IRequestHandler<UpdateCartItemCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public UpdateCartItemCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(UpdateCartItemCommand request, CancellationToken cancellationToken)
    {
        var item = await GetOwnedCartItemAsync(request.Id, cancellationToken);
        item.UpdateQuantity(request.Quantity);
        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task<CartItem> GetOwnedCartItemAsync(Guid id, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();
        var item = await _context.CartItems.NotDeleted()
            .Include(i => i.Cart)
            .FirstOrDefaultAsync(i => i.Id == id, cancellationToken)
            ?? throw new NotFoundException(nameof(CartItem), id);

        if (item.Cart.UserId != userId)
            throw new ForbiddenException();

        return item;
    }
}

public sealed record RemoveCartItemCommand(Guid Id) : IRequest;

public sealed class RemoveCartItemCommandHandler : IRequestHandler<RemoveCartItemCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public RemoveCartItemCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(RemoveCartItemCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();
        var item = await _context.CartItems.NotDeleted()
            .Include(i => i.Cart)
            .FirstOrDefaultAsync(i => i.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(CartItem), request.Id);

        if (item.Cart.UserId != userId)
            throw new ForbiddenException();

        item.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
