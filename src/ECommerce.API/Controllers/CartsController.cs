using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.Carts;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RolePolicies.CustomerOrAdmin)]
public sealed class CartsController : ControllerBase
{
    private readonly IMediator _mediator;
    public CartsController(IMediator mediator) => _mediator = mediator;

    [HttpGet("me")]
    public async Task<IActionResult> GetMyCart(CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetMyCartQuery(), cancellationToken));

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] AddCartItemCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("items/{id:guid}")]
    public async Task<IActionResult> UpdateItem(Guid id, [FromBody] UpdateCartItemRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateCartItemCommand(id, request.Quantity), cancellationToken);
        return NoContent();
    }

    [HttpDelete("items/{id:guid}")]
    public async Task<IActionResult> RemoveItem(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new RemoveCartItemCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateCartItemRequest
{
    public int Quantity { get; set; }
}
