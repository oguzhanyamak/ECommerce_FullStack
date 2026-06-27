using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.VariantTypes;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class VariantTypesController : ControllerBase
{
    private readonly IMediator _mediator;
    public VariantTypesController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetVariantTypesQuery(), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Create([FromBody] CreateVariantTypeCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = RolePolicies.CatalogWrite)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateVariantTypeRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateVariantTypeCommand(id, request.Name), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = RolePolicies.AdminOnly)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteVariantTypeCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateVariantTypeRequest
{
    public string Name { get; set; } = string.Empty;
}
