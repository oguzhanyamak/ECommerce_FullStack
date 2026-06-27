using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Products;

public sealed record ProductDto(
    Guid Id,
    string Name,
    string Slug,
    string Description,
    string? ShortDescription,
    Guid BrandId,
    Guid CategoryId,
    ProductStatus Status);

public sealed record GetProductsQuery : IRequest<IReadOnlyList<ProductDto>>;

public sealed class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, IReadOnlyList<ProductDto>>
{
    private readonly IApplicationDbContext _context;
    public GetProductsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken) =>
        await _context.Products.NotDeleted()
            .OrderByDescending(p => p.CreatedDate)
            .Select(p => new ProductDto(p.Id, p.Name, p.Slug, p.Description, p.ShortDescription, p.BrandId, p.CategoryId, p.Status))
            .ToListAsync(cancellationToken);
}

public sealed record GetProductByIdQuery(Guid Id) : IRequest<ProductDto>;

public sealed class GetProductByIdQueryHandler : IRequestHandler<GetProductByIdQuery, ProductDto>
{
    private readonly IApplicationDbContext _context;
    public GetProductByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<ProductDto> Handle(GetProductByIdQuery request, CancellationToken cancellationToken) =>
        await _context.Products.NotDeleted()
            .Where(p => p.Id == request.Id)
            .Select(p => new ProductDto(p.Id, p.Name, p.Slug, p.Description, p.ShortDescription, p.BrandId, p.CategoryId, p.Status))
            .FirstOrDefaultAsync(cancellationToken)
        ?? throw new NotFoundException(nameof(Product), request.Id);
}

public sealed record CreateProductCommand(
    string Name,
    string Slug,
    string Description,
    string? ShortDescription,
    Guid BrandId,
    Guid CategoryId,
    ProductStatus Status) : IRequest<Guid>;

public sealed class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Description).NotEmpty();
        RuleFor(x => x.BrandId).NotEmpty();
        RuleFor(x => x.CategoryId).NotEmpty();
    }
}

public sealed class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateProductCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        await ValidateReferencesAsync(request.BrandId, request.CategoryId, cancellationToken);

        var product = new Product(request.Name, request.Slug, request.Description, request.BrandId, request.CategoryId);
        product.Update(request.Name, request.Slug, request.Description, request.ShortDescription,
            request.BrandId, request.CategoryId, request.Status);

        _context.Products.Add(product);
        await _context.SaveChangesAsync(cancellationToken);
        return product.Id;
    }

    private async Task ValidateReferencesAsync(Guid brandId, Guid categoryId, CancellationToken cancellationToken)
    {
        if (!await _context.Brands.NotDeleted().AnyAsync(b => b.Id == brandId, cancellationToken))
            throw new NotFoundException(nameof(Brand), brandId);

        if (!await _context.Categories.NotDeleted().AnyAsync(c => c.Id == categoryId, cancellationToken))
            throw new NotFoundException(nameof(Category), categoryId);
    }
}

public sealed record UpdateProductCommand(
    Guid Id,
    string Name,
    string Slug,
    string Description,
    string? ShortDescription,
    Guid BrandId,
    Guid CategoryId,
    ProductStatus Status) : IRequest;

public sealed class UpdateProductCommandValidator : AbstractValidator<UpdateProductCommand>
{
    public UpdateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Description).NotEmpty();
    }
}

public sealed class UpdateProductCommandHandler : IRequestHandler<UpdateProductCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateProductCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateProductCommand request, CancellationToken cancellationToken)
    {
        var product = await _context.Products.NotDeleted()
            .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        if (!await _context.Brands.NotDeleted().AnyAsync(b => b.Id == request.BrandId, cancellationToken))
            throw new NotFoundException(nameof(Brand), request.BrandId);

        if (!await _context.Categories.NotDeleted().AnyAsync(c => c.Id == request.CategoryId, cancellationToken))
            throw new NotFoundException(nameof(Category), request.CategoryId);

        product.Update(request.Name, request.Slug, request.Description, request.ShortDescription,
            request.BrandId, request.CategoryId, request.Status);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteProductCommand(Guid Id) : IRequest;

public sealed class DeleteProductCommandHandler : IRequestHandler<DeleteProductCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteProductCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteProductCommand request, CancellationToken cancellationToken)
    {
        var product = await _context.Products.NotDeleted()
            .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        product.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
