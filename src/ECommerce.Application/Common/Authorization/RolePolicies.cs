using ECommerce.Domain.Enums;

namespace ECommerce.Application.Common.Authorization;

public static class RolePolicies
{
    public const string AdminOnly = Roles.Admin;
    public const string CatalogWrite = $"{Roles.Admin},{Roles.Seller}";
    public const string ManagerOrAdmin = $"{Roles.Admin},{Roles.Manager}";
    public const string CouponWrite = $"{Roles.Admin},{Roles.Manager}";
    public const string OrderManagement = $"{Roles.Admin},{Roles.Manager}";
    public const string CustomerOnly = Roles.Customer;
    public const string CustomerOrAdmin = $"{Roles.Customer},{Roles.Admin}";
    public const string ReviewModeration = $"{Roles.Admin},{Roles.Manager}";
}
