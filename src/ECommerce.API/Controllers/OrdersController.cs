using ECommerce.Application.Common.Authorization;
using ECommerce.Application.Features.Orders;
using ECommerce.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class OrdersController : ControllerBase
{
    private readonly IMediator _mediator;
    public OrdersController(IMediator mediator) => _mediator = mediator;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? userId, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetOrdersQuery(userId), cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken) =>
        Ok(await _mediator.Send(new GetOrderByIdQuery(id), cancellationToken));

    [HttpPost]
    [Authorize(Roles = RolePolicies.CustomerOnly)]
    public async Task<IActionResult> Create([FromBody] CreateOrderCommand command, CancellationToken cancellationToken)
    {
        var id = await _mediator.Send(command, cancellationToken);
        return Ok(new { id });
    }

    [HttpPut("{id:guid}/status")]
    [Authorize(Roles = RolePolicies.OrderManagement)]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateOrderStatusRequest request, CancellationToken cancellationToken)
    {
        await _mediator.Send(new UpdateOrderStatusCommand(id, request.Status), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new CancelOrderCommand(id), cancellationToken);
        return NoContent();
    }
}

public sealed class UpdateOrderStatusRequest
{
    public OrderStatus Status { get; set; }
}
