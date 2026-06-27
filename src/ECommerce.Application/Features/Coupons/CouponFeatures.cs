using ECommerce.Application.Common.Exceptions;
using ECommerce.Application.Common.Extensions;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Application.Features.Coupons;

public sealed record CouponDto(
    Guid Id, string Code, string? Description, decimal? DiscountAmount, decimal? DiscountPercent,
    decimal? MinPurchase, int? MaxUsage, int UsedCount, DateTime? ValidFrom, DateTime? ValidTo, bool IsActive);

public sealed record GetCouponsQuery : IRequest<IReadOnlyList<CouponDto>>;

public sealed class GetCouponsQueryHandler : IRequestHandler<GetCouponsQuery, IReadOnlyList<CouponDto>>
{
    private readonly IApplicationDbContext _context;
    public GetCouponsQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<IReadOnlyList<CouponDto>> Handle(GetCouponsQuery request, CancellationToken cancellationToken) =>
        await _context.Coupons.NotDeleted()
            .OrderByDescending(c => c.CreatedDate)
            .Select(c => new CouponDto(c.Id, c.Code, c.Description, c.DiscountAmount, c.DiscountPercent,
                c.MinPurchase, c.MaxUsage, c.UsedCount, c.ValidFrom, c.ValidTo, c.IsActive))
            .ToListAsync(cancellationToken);
}

public sealed record ValidateCouponQuery(string Code, decimal CartTotal) : IRequest<CouponDto>;

public sealed class ValidateCouponQueryHandler : IRequestHandler<ValidateCouponQuery, CouponDto>
{
    private readonly IApplicationDbContext _context;
    public ValidateCouponQueryHandler(IApplicationDbContext context) => _context = context;

    public async Task<CouponDto> Handle(ValidateCouponQuery request, CancellationToken cancellationToken)
    {
        var coupon = await _context.Coupons.NotDeleted()
            .FirstOrDefaultAsync(c => c.Code == request.Code, cancellationToken)
            ?? throw new NotFoundException("Coupon", request.Code);

        if (!coupon.IsValid() || (coupon.MinPurchase.HasValue && request.CartTotal < coupon.MinPurchase))
            throw new InvalidOperationException("Coupon is not valid for this cart.");

        return new CouponDto(coupon.Id, coupon.Code, coupon.Description, coupon.DiscountAmount, coupon.DiscountPercent,
            coupon.MinPurchase, coupon.MaxUsage, coupon.UsedCount, coupon.ValidFrom, coupon.ValidTo, coupon.IsActive);
    }
}

public sealed record CreateCouponCommand(
    string Code, string? Description, decimal? DiscountAmount, decimal? DiscountPercent,
    decimal? MinPurchase, int? MaxUsage, DateTime? ValidFrom, DateTime? ValidTo) : IRequest<Guid>;

public sealed class CreateCouponCommandValidator : AbstractValidator<CreateCouponCommand>
{
    public CreateCouponCommandValidator() => RuleFor(x => x.Code).NotEmpty().MaximumLength(50);
}

public sealed class CreateCouponCommandHandler : IRequestHandler<CreateCouponCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    public CreateCouponCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task<Guid> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = new Coupon(request.Code, request.DiscountAmount, request.DiscountPercent,
            request.MinPurchase, request.MaxUsage, request.ValidFrom, request.ValidTo);
        coupon.Update(request.Code, request.Description, request.DiscountAmount, request.DiscountPercent,
            request.MinPurchase, request.MaxUsage, request.ValidFrom, request.ValidTo, true);

        _context.Coupons.Add(coupon);
        await _context.SaveChangesAsync(cancellationToken);
        return coupon.Id;
    }
}

public sealed record UpdateCouponCommand(
    Guid Id, string Code, string? Description, decimal? DiscountAmount, decimal? DiscountPercent,
    decimal? MinPurchase, int? MaxUsage, DateTime? ValidFrom, DateTime? ValidTo, bool IsActive) : IRequest;

public sealed class UpdateCouponCommandHandler : IRequestHandler<UpdateCouponCommand>
{
    private readonly IApplicationDbContext _context;
    public UpdateCouponCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(UpdateCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _context.Coupons.NotDeleted()
            .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Coupon), request.Id);

        coupon.Update(request.Code, request.Description, request.DiscountAmount, request.DiscountPercent,
            request.MinPurchase, request.MaxUsage, request.ValidFrom, request.ValidTo, request.IsActive);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

public sealed record DeleteCouponCommand(Guid Id) : IRequest;

public sealed class DeleteCouponCommandHandler : IRequestHandler<DeleteCouponCommand>
{
    private readonly IApplicationDbContext _context;
    public DeleteCouponCommandHandler(IApplicationDbContext context) => _context = context;

    public async Task Handle(DeleteCouponCommand request, CancellationToken cancellationToken)
    {
        var coupon = await _context.Coupons.NotDeleted()
            .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Coupon), request.Id);

        coupon.SoftDelete();
        await _context.SaveChangesAsync(cancellationToken);
    }
}
