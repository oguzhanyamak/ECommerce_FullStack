using ECommerce.Domain.Enums;

namespace ECommerce.Application.Common.Interfaces;

public interface IRoleManager
{
    Task<bool> CreateRoleAsync(string roleName);
    Task<bool> DeleteRoleAsync(string roleName);
    Task<bool> AssignRoleAsync(string userId, string roleName);
    Task<bool> RemoveRoleAsync(string userId, string roleName);
    Task<bool> IsInRoleAsync(string userId, string roleName);
    Task<IList<string>> GetUserRolesAsync(string userId);
    Task<IList<string>> GetAllRolesAsync();
}