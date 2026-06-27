using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.ProductVariants;
using ECommerce.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ProductVariantsController : ControllerBase
{
    private readonly IMediator _mediator;
    public ProductVariantsController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] Guid? productId, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetProductVariantsQuery(productId), cancellationToken));

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetProductVariantByIdQuery(id), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Create([FromBody] CreateProductVariantCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductVariantRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateProductVariantCommand(
            id,
            request.Sku,
            request.Barcode,
            request.Price,
            request.DiscountPrice,
            request.Stock,
            request.Status,
            request.VariantValueIds), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = RolePolicies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteProductVariantCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateProductVariantRequest
{
    public string Sku { get; set; } = string.Empty;
    public string? Barcode { get; set; }
    public decimal Price { get; set; }
    public decimal? DiscountPrice { get; set; }
    public int Stock { get; set; }
    public VariantStatus Status { get; set; }
    public IReadOnlyList<Guid>? VariantValueIds { get; set; }
}
