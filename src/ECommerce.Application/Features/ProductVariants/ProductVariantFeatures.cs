using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.ProductVariants;

public sealed record ProductVariantOptionDto(Guid VariantTypeId, string TypeName, string Value);

public sealed record ProductVariantDto(
    Guid Id,
    Guid ProductId,
    string Sku,
    string? Barcode,
    decimal Price,
    decimal? DiscountPrice,
    int Stock,
    VariantStatus Status,
    IReadOnlyList<string> VariantValues,
    IReadOnlyList<Guid> VariantValueIds,
    IReadOnlyList<ProductVariantOptionDto> Options);

public sealed record GetProductVariantsQuery(Guid? ProductId) : IRequest<IReadOnlyList<ProductVariantDto>>;

public sealed class GetProductVariantsQueryHandler : IRequestHandler<GetProductVariantsQuery, IReadOnlyList<ProductVariantDto>>
{
    private readonly IApplicationDbContext _context;
    public GetProductVariantsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<ProductVariantDto>> Handle(GetProductVariantsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.ProductVariants.NotDeleted().AsQueryable();
        if (request.ProductId.HasValue)
        {
            query = query.Where(pv => pv.ProductId == request.ProductId);
        }

        return await query
            .Select(pv => new ProductVariantDto(
                pv.Id,
                pv.ProductId,
                pv.Sku,
                pv.Barcode,
                pv.Price,
                pv.DiscountPrice,
                pv.Stock,
                pv.Status,
                pv.VariantValues.Select(vv => vv.Value).ToList(),
                pv.VariantValues.Select(vv => vv.Id).ToList(),
                pv.VariantValues
                    .Select(vv => new ProductVariantOptionDto(vv.VariantTypeId, vv.VariantType.Name, vv.Value))
                    .ToList()))
            .ToListAsync(cancellationToken);
    }
}

public sealed record GetProductVariantByIdQuery(Guid Id) : IRequest<ProductVariantDto>;

public sealed class GetProductVariantByIdQueryHandler : IRequestHandler<GetProductVariantByIdQuery, ProductVariantDto>
{
    private readonly IApplicationDbContext _context;
    public GetProductVariantByIdQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<ProductVariantDto> Handle(GetProductVariantByIdQuery request, CancellationToken cancellationToken) =>
        await _context.ProductVariants.NotDeleted()
            .Where(pv => pv.Id == request.Id)
            .Select(pv => new ProductVariantDto(
                pv.Id,
                pv.ProductId,
                pv.Sku,
                pv.Barcode,
                pv.Price,
                pv.DiscountPrice,
                pv.Stock,
                pv.Status,
                pv.VariantValues.Select(vv => vv.Value).ToList(),
                pv.VariantValues.Select(vv => vv.Id).ToList(),
                pv.VariantValues
                    .Select(vv => new ProductVariantOptionDto(vv.VariantTypeId, vv.VariantType.Name, vv.Value))
                    .ToList()))
            .FirstOrDefaultAsync(cancellationToken)
        ?? throw new NotFoundException(nameof(ProductVariant), request.Id);
}

public sealed record CreateProductVariantCommand(
    Guid ProductId,
    string Sku,
    decimal Price,
    int Stock,
    string? Barcode,
    decimal? DiscountPrice,
    VariantStatus Status,
    IReadOnlyList<Guid>? VariantValueIds) : IRequest<Guid>;

public sealed class CreateProductVariantCommandValidator : AbstractValidator<CreateProductVariantCommand>
{
    public CreateProductVariantCommandValidator()
    {
        RuleFor(x => x.Sku).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Price).GreaterThan(0);
        RuleFor(x => x.Stock).GreaterThanOrEqualTo(0);
    }
}

public sealed class CreateProductVariantCommandHandler : IRequestHandler<CreateProductVariantCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateProductVariantCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateProductVariantCommand request, CancellationToken cancellationToken)
    {
        if (!await _context.Products.NotDeleted().AnyAsync(p => p.Id == request.ProductId, cancellationToken))
        {
            throw new NotFoundException(nameof(Product), request.ProductId);
        }

        var variant = new ProductVariant(request.ProductId, request.Sku, request.Price, request.Stock);
        variant.Update(
            request.Sku,
            request.Barcode,
            request.Price,
            request.DiscountPrice,
            request.Stock,
            null,
            null,
            null,
            request.Status);

        await AttachVariantValuesAsync(variant, request.VariantValueIds, cancellationToken);

        _context.ProductVariants.Add(variant);
        await _context.SaveChangesAsync(cancellationToken);
        return variant.Id;
    }

    private async Task AttachVariantValuesAsync(
        ProductVariant variant,
        IReadOnlyList<Guid>? variantValueIds,
        CancellationToken cancellationToken)
    {
        if (variantValueIds is null || variantValueIds.Count == 0)
        {
            return;
        }

        var values = await _context.VariantValues.NotDeleted()
            .Where(v => variantValueIds.Contains(v.Id))
            .ToListAsync(cancellationToken);

        if (values.Count != variantValueIds.Count)
        {
            throw new InvalidOperationException("One or more variant values were not found.");
        }

        var typeIds = values.Select(v => v.VariantTypeId).ToList();
        if (typeIds.Count != typeIds.Distinct().Count())
        {
            throw new InvalidOperationException("Only one value per variant type is allowed on a SKU.");
        }

        foreach (var value in values)
        {
            variant.VariantValues.Add(value);
        }
    }
}

public sealed record UpdateProductVariantCommand(
    Guid Id,
    string Sku,
    string? Barcode,
    decimal Price,
    decimal? DiscountPrice,
    int Stock,
    VariantStatus Status,
    IReadOnlyList<Guid>? VariantValueIds) : IRequest;

public sealed class UpdateProductVariantCommandHandler : IRequestHandler<UpdateProductVariantCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateProductVariantCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateProductVariantCommand request, CancellationToken cancellationToken)
    {
        var variant = await _context.ProductVariants.NotDeleted()
            .Include(pv => pv.VariantValues)
            .FirstOrDefaultAsync(pv => pv.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ProductVariant), request.Id);

        variant.Update(
            request.Sku,
            request.Barcode,
            request.Price,
            request.DiscountPrice,
            request.Stock,
            null,
            null,
            null,
            request.Status);

        variant.VariantValues.Clear();

        if (request.VariantValueIds is { Count: > 0 })
        {
            var values = await _context.VariantValues.NotDeleted()
                .Where(v => request.VariantValueIds.Contains(v.Id))
                .ToListAsync(cancellationToken);

            if (values.Count != request.VariantValueIds.Count)
            {
                throw new InvalidOperationException("One or more variant values were not found.");
            }

            var typeIds = values.Select(v => v.VariantTypeId).ToList();
            if (typeIds.Count != typeIds.Distinct().Count())
            {
                throw new InvalidOperationException("Only one value per variant type is allowed on a SKU.");
            }

            foreach (var value in values)
            {
                variant.VariantValues.Add(value);
            }
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteProductVariantCommand(Guid Id) : IRequest;

public sealed class DeleteProductVariantCommandHandler : IRequestHandler<DeleteProductVariantCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteProductVariantCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteProductVariantCommand request, CancellationToken cancellationToken)
    {
        var variant = await _context.ProductVariants.NotDeleted()
            .FirstOrDefaultAsync(pv => pv.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ProductVariant), request.Id);

        variant.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
