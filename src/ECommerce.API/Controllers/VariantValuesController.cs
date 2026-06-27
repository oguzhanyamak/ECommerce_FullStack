using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.VariantValues;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class VariantValuesController : ControllerBase
{
    private readonly IMediator _mediator;
    public VariantValuesController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] Guid? variantTypeId, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetVariantValuesQuery(variantTypeId), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Create([FromBody] CreateVariantValueCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateVariantValueRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateVariantValueCommand(id, request.Value), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = RolePolicies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteVariantValueCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateVariantValueRequest
{
    public string Value { get; set; } = string.Empty;
}
