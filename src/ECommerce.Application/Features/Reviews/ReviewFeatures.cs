using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Reviews;

public sealed record ReviewDto(
    Guid Id, Guid? ProductId, string UserId, int Rating, string? Title, string? Comment, bool IsApproved);

public sealed record GetReviewsQuery(Guid? ProductId, bool? ApprovedOnly) : IRequest<IReadOnlyList<ReviewDto>>;

public sealed class GetReviewsQueryHandler : IRequestHandler<GetReviewsQuery, IReadOnlyList<ReviewDto>>
{
    private readonly IApplicationDbContext _context;
    public GetReviewsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<ReviewDto>> Handle(GetReviewsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Reviews.NotDeleted().AsQueryable();

        if (request.ProductId.HasValue)
            query = query.Where(r => r.ProductId == request.ProductId);

        if (request.ApprovedOnly == true)
            query = query.Where(r => r.IsApproved);

        return await query
            .OrderByDescending(r => r.CreatedDate)
            .Select(r => new ReviewDto(r.Id, r.ProductId, r.UserId, r.Rating, r.Title, r.Comment, r.IsApproved))
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateReviewCommand(Guid ProductId, int Rating, string? Title, string? Comment) : IRequest<Guid>;

public sealed class CreateReviewCommandValidator : AbstractValidator<CreateReviewCommand>
{
    public CreateReviewCommandValidator()
    {
        RuleFor(x => x.Rating).InclusiveBetween(1, 5);
    }
}

public sealed class CreateReviewCommandHandler : IRequestHandler<CreateReviewCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public CreateReviewCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateReviewCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUser.UserId ?? throw new ForbiddenException();

        if (!await _context.Products.NotDeleted().AnyAsync(p => p.Id == request.ProductId, cancellationToken))
            throw new NotFoundException(nameof(Product), request.ProductId);

        var review = new Review(request.ProductId, userId, request.Rating, request.Title, request.Comment);
        _context.Reviews.Add(review);
        await _context.SaveChangesAsync(cancellationToken);
        return review.Id;
    }
}

public sealed record UpdateReviewCommand(Guid Id, int Rating, string? Title, string? Comment) : IRequest;

public sealed class UpdateReviewCommandHandler : IRequestHandler<UpdateReviewCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public UpdateReviewCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(UpdateReviewCommand request, CancellationToken cancellationToken)
    {
        var review = await GetReviewWithAccessAsync(request.Id, cancellationToken);
        review.Update(request.Rating, request.Title, request.Comment);
        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task<Review> GetReviewWithAccessAsync(Guid id, CancellationToken cancellationToken)
    {
        var review = await _context.Reviews.NotDeleted()
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken)
            ?? throw new NotFoundException(nameof(Review), id);

        if (!_currentUser.IsInRole(Roles.Admin) && !_currentUser.IsInRole(Roles.Manager) && review.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        return review;
    }
}

public sealed record ApproveReviewCommand(Guid Id) : IRequest;

public sealed class ApproveReviewCommandHandler : IRequestHandler<ApproveReviewCommand>
{
    private readonly IApplicationDbContext _context;
    public ApproveReviewCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(ApproveReviewCommand request, CancellationToken cancellationToken)
    {
        var review = await _context.Reviews.NotDeleted()
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Review), request.Id);

        review.Approve();
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteReviewCommand(Guid Id) : IRequest;

public sealed class DeleteReviewCommandHandler : IRequestHandler<DeleteReviewCommand>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;
    public DeleteReviewCommandHandler(IApplicationDbContext context, ICurrentUserService currentUser)
    {
        _context = context;
        _currentUser = currentUser;
    }

    public async Task Handle(DeleteReviewCommand request, CancellationToken cancellationToken)
    {
        var review = await _context.Reviews.NotDeleted()
            .FirstOrDefaultAsync(r => r.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Review), request.Id);

        if (!_currentUser.IsInRole(Roles.Admin) && review.UserId != _currentUser.UserId)
            throw new ForbiddenException();

        review.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
