using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Brands;

public sealed record BrandDto(Guid Id, string Name, string Slug, string? Description, string? Logo, bool IsActive);

public sealed record GetBrandsQuery : IRequest<IReadOnlyList<BrandDto>>;

public sealed class GetBrandsQueryHandler : IRequestHandler<GetBrandsQuery, IReadOnlyList<BrandDto>>
{
    private readonly IApplicationDbContext _context;
    public GetBrandsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<BrandDto>> Handle(GetBrandsQuery request, CancellationToken cancellationToken) =>
        await _context.Brands.NotDeleted()
            .OrderBy(b => b.Name)
            .Select(b => new BrandDto(b.Id, b.Name, b.Slug, b.Description, b.Logo, b.IsActive))
            .ToListAsync(cancellationToken);
}

public sealed record GetBrandByIdQuery(Guid Id) : IRequest<BrandDto>;

public sealed class GetBrandByIdQueryHandler : IRequestHandler<GetBrandByIdQuery, BrandDto>
{
    private readonly IApplicationDbContext _context;
    public GetBrandByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<BrandDto> Handle(GetBrandByIdQuery request, CancellationToken cancellationToken) =>
        await _context.Brands.NotDeleted()
            .Where(b => b.Id == request.Id)
            .Select(b => new BrandDto(b.Id, b.Name, b.Slug, b.Description, b.Logo, b.IsActive))
            .FirstOrDefaultAsync(cancellationToken)
        ?? throw new NotFoundException(nameof(Brand), request.Id);
}

public sealed record CreateBrandCommand(string Name, string Slug, string? Description, string? Logo) : IRequest<Guid>;

public sealed class CreateBrandCommandValidator : AbstractValidator<CreateBrandCommand>
{
    public CreateBrandCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200);
    }
}

public sealed class CreateBrandCommandHandler : IRequestHandler<CreateBrandCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateBrandCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateBrandCommand request, CancellationToken cancellationToken)
    {
        var brand = new Brand(request.Name, request.Slug, request.Description, request.Logo);
        _context.Brands.Add(brand);
        await _context.SaveChangesAsync(cancellationToken);
        return brand.Id;
    }
}

public sealed record UpdateBrandCommand(Guid Id, string Name, string Slug, string? Description, string? Logo, bool IsActive) : IRequest;

public sealed class UpdateBrandCommandValidator : AbstractValidator<UpdateBrandCommand>
{
    public UpdateBrandCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200);
    }
}

public sealed class UpdateBrandCommandHandler : IRequestHandler<UpdateBrandCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateBrandCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateBrandCommand request, CancellationToken cancellationToken)
    {
        var brand = await _context.Brands.NotDeleted()
            .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Brand), request.Id);

        brand.Update(request.Name, request.Slug, request.Description, request.Logo, request.IsActive);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteBrandCommand(Guid Id) : IRequest;

public sealed class DeleteBrandCommandHandler : IRequestHandler<DeleteBrandCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteBrandCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteBrandCommand request, CancellationToken cancellationToken)
    {
        var brand = await _context.Brands.NotDeleted()
            .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Brand), request.Id);

        brand.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
