using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Favorites;

public sealed record FavoriteDto(Guid Id, Guid? ProductId, string UserId);

public sealed record GetFavoritesQuery : IRequest<IReadOnlyList<FavoriteDto>>;

public sealed class GetFavoritesQueryHandler : IRequestHandler<GetFavoritesQuery, IReadOnlyList<FavoriteDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public GetFavoritesQueryHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<IReadOnlyList<FavoriteDto>> Handle(GetFavoritesQuery request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();
        return await _context.Favorites.NotDeleted()
            .Where(f => f.UserId == userId)
            .Select(f => new FavoriteDto(f.Id, f.ProductId, f.UserId))
            .ToListAsync(cancellationToken);
    }
}

public sealed record AddFavoriteCommand(Guid ProductId) : IRequest<Guid>;

public sealed class AddFavoriteCommandHandler : IRequestHandler<AddFavoriteCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public AddFavoriteCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(AddFavoriteCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        if (!await _context.Products.NotDeleted().AnyAsync(p => p.Id == request.ProductId, cancellationToken))
            throw new NotFoundException(nameof(Product), request.ProductId);

        var exists = await _context.Favorites.NotDeleted()
            .AnyAsync(f => f.UserId == userId && f.ProductId == request.ProductId, cancellationToken);
        if (exists)
            throw new InvalidOperationException("Product is already in favorites.");

        var favorite = new Favorite(request.ProductId, userId);
        _context.Favorites.Add(favorite);
        await _context.SaveChangesAsync(cancellationToken);
        return favorite.Id;
    }
}

public sealed record RemoveFavoriteCommand(Guid Id) : IRequest;

public sealed class RemoveFavoriteCommandHandler : IRequestHandler<RemoveFavoriteCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public RemoveFavoriteCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(RemoveFavoriteCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();
        var favorite = await _context.Favorites.NotDeleted()
            .FirstOrDefaultAsync(f => f.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Favorite), request.Id);

        if (!_currentUser.IsInRole(Roles.Admin) && favorite.UserId != userId)
            throw new ForbiddenException();

        favorite.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
