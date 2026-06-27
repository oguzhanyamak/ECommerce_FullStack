using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.ProductImages;

public sealed record ProductImageDto(Guid Id, Guid? ProductId, string Url, string? AltText, int DisplayOrder, bool IsMain);

public sealed record GetProductImagesQuery(Guid? ProductId) : IRequest<IReadOnlyList<ProductImageDto>>;

public sealed class GetProductImagesQueryHandler : IRequestHandler<GetProductImagesQuery, IReadOnlyList<ProductImageDto>>
{
    private readonly IApplicationDbContext _context;
    public GetProductImagesQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<ProductImageDto>> Handle(GetProductImagesQuery request, CancellationToken cancellationToken)
    {
        var query = _context.ProductImages.NotDeleted().AsQueryable();
        if (request.ProductId.HasValue)
            query = query.Where(i => i.ProductId == request.ProductId);

        return await query.OrderBy(i => i.DisplayOrder)
            .Select(i => new ProductImageDto(i.Id, i.ProductId, i.Url, i.AltText, i.DisplayOrder, i.IsMain))
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateProductImageCommand(Guid ProductId, string Url, string? AltText, int DisplayOrder, bool IsMain) : IRequest<Guid>;

public sealed class CreateProductImageCommandValidator : AbstractValidator<CreateProductImageCommand>
{
    public CreateProductImageCommandValidator()
    {
        RuleFor(x => x.Url).NotEmpty().MaximumLength(500);
    }
}

public sealed class CreateProductImageCommandHandler : IRequestHandler<CreateProductImageCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateProductImageCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateProductImageCommand request, CancellationToken cancellationToken)
    {
        if (!await _context.Products.NotDeleted().AnyAsync(p => p.Id == request.ProductId, cancellationToken))
            throw new NotFoundException(nameof(Product), request.ProductId);

        var image = new ProductImage(request.ProductId, request.Url, request.AltText, request.DisplayOrder, request.IsMain);
        _context.ProductImages.Add(image);
        await _context.SaveChangesAsync(cancellationToken);
        return image.Id;
    }
}

public sealed record UpdateProductImageCommand(Guid Id, string Url, string? AltText, int DisplayOrder, bool IsMain) : IRequest;

public sealed class UpdateProductImageCommandHandler : IRequestHandler<UpdateProductImageCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateProductImageCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateProductImageCommand request, CancellationToken cancellationToken)
    {
        var image = await _context.ProductImages.NotDeleted()
            .FirstOrDefaultAsync(i => i.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ProductImage), request.Id);

        image.Update(request.Url, request.AltText, request.DisplayOrder, request.IsMain);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteProductImageCommand(Guid Id) : IRequest;

public sealed class DeleteProductImageCommandHandler : IRequestHandler<DeleteProductImageCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteProductImageCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteProductImageCommand request, CancellationToken cancellationToken)
    {
        var image = await _context.ProductImages.NotDeleted()
            .FirstOrDefaultAsync(i => i.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(ProductImage), request.Id);

        image.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
