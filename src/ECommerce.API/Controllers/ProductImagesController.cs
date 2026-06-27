using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.ProductImages;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ProductImagesController : ControllerBase
{
    private readonly IMediator _mediator;
    public ProductImagesController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] Guid? productId, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetProductImagesQuery(productId), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Create([FromBody] CreateProductImageCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductImageRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateProductImageCommand(id, request.Url, request.AltText, request.DisplayOrder, request.IsMain), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = RolePolicies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteProductImageCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateProductImageRequest
{
    public string Url { get; set; } = string.Empty;
    public string? AltText { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsMain { get; set; }
}
