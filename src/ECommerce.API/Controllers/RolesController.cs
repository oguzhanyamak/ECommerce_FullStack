using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
public class RolesController : ControllerBase
{
    private readonly IRoleManager _roleManager;

    public RolesController(IRoleManager roleManager)
    {
        _roleManager = roleManager;
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateRole([FromBody] string roleName)
    {
        if (string.IsNullOrWhiteSpace(roleName))
            return BadRequest("Role name cannot be empty");

        var result = await _roleManager.CreateRoleAsync(roleName);
        if (result)
            return Ok(new { message = $"Role '{roleName}' created successfully" });
        
        return BadRequest(new { message = $"Role '{roleName}' already exists or could not be created" });
    }

    [HttpDelete("delete/{roleName}")]
    public async Task<IActionResult> DeleteRole(string roleName)
    {
        var result = await _roleManager.DeleteRoleAsync(roleName);
        if (result)
            return Ok(new { message = $"Role '{roleName}' deleted successfully" });
        
        return NotFound(new { message = $"Role '{roleName}' not found" });
    }

    [HttpPost("assign")]
    public async Task<IActionResult> AssignRole([FromBody] AssignRoleRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.UserId) || string.IsNullOrWhiteSpace(request.RoleName))
            return BadRequest("UserId and RoleName are required");

        var result = await _roleManager.AssignRoleAsync(request.UserId, request.RoleName);
        if (result)
            return Ok(new { message = $"Role '{request.RoleName}' assigned to user successfully" });
        
        return BadRequest(new { message = "User not found or role assignment failed" });
    }

    [HttpPost("remove")]
    public async Task<IActionResult> RemoveRole([FromBody] AssignRoleRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.UserId) || string.IsNullOrWhiteSpace(request.RoleName))
            return BadRequest("UserId and RoleName are required");

        var result = await _roleManager.RemoveRoleAsync(request.UserId, request.RoleName);
        if (result)
            return Ok(new { message = $"Role '{request.RoleName}' removed from user successfully" });
        
        return BadRequest(new { message = "User not found or role removal failed" });
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserRoles(string userId)
    {
        var roles = await _roleManager.GetUserRolesAsync(userId);
        return Ok(new { userId, roles });
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAllRoles()
    {
        var roles = await _roleManager.GetAllRolesAsync();
        return Ok(new { roles });
    }
}

public class AssignRoleRequest
{
    public string UserId { get; set; } = string.Empty;
    public string RoleName { get; set; } = string.Empty;
}