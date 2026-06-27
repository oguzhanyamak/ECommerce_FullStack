using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.Coupons;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class CouponsController : ControllerBase
{
    private readonly IMediator _mediator;
    public CouponsController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [Authorize(Roles = RolePolicies.CouponWrite)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetCouponsQuery(), cancellationToken));

    [HttpGet("validate")]
    [AllowAnonymous]
    public async Task<IActionResult> Validate([FromQuery] string code, [FromQuery] decimal cartTotal, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new ValidateCouponQuery(code, cartTotal), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CouponWrite)]
    public async Task<IActionResult> Create([FromBody] CreateCouponCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = RolePolicies.CouponWrite)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateCouponRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateCouponCommand(id, request.Code, request.Description, request.DiscountAmount,
            request.DiscountPercent, request.MinPurchase, request.MaxUsage, request.ValidFrom, request.ValidTo, request.IsActive), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = RolePolicies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteCouponCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateCouponRequest
{
    public string Code { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal? DiscountAmount { get; set; }
    public decimal? DiscountPercent { get; set; }
    public decimal? MinPurchase { get; set; }
    public int? MaxUsage { get; set; }
    public DateTime? ValidFrom { get; set; }
    public DateTime? ValidTo { get; set; }
    public bool IsActive { get; set; } = true;
}
