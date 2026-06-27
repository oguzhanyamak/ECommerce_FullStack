using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ECommerce.Infrastructure.Persistence.Seeding;

public sealed class ApplicationDbSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<AppUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly SeedSettings _settings;
    private readonly ILogger<ApplicationDbSeeder> _logger;

    public ApplicationDbSeeder(
        ApplicationDbContext context,
        UserManager<AppUser> userManager,
        RoleManager<IdentityRole> roleManager,
        IOptions<SeedSettings> settings,
        ILogger<ApplicationDbSeeder> logger)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
        _settings = settings.Value;
        _logger = logger;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (!_settings.Enabled)
        {
            _logger.LogInformation("Database seeding is disabled");
            return;
        }

        await SeedRolesAsync(cancellationToken);
        await SeedUsersAsync(cancellationToken);
        await SeedCatalogIfNeededAsync(cancellationToken);
        await SeedDemoDataAsync(cancellationToken);

        _logger.LogInformation("Database seed completed successfully");
    }

    private async Task SeedRolesAsync(CancellationToken cancellationToken)
    {
        foreach (var roleName in new[] { Roles.Admin, Roles.Customer, Roles.Seller, Roles.Manager })
        {
            if (await _roleManager.RoleExistsAsync(roleName))
            {
                continue;
            }

            var result = await _roleManager.CreateAsync(new IdentityRole(roleName));
            if (!result.Succeeded)
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                throw new InvalidOperationException($"Failed to create role '{roleName}': {errors}");
            }

            _logger.LogInformation("Created role {Role}", roleName);
        }
    }

    private async Task SeedUsersAsync(CancellationToken cancellationToken)
    {
        await CreateUserIfNotExistsAsync(
            _settings.AdminEmail,
            _settings.AdminPassword,
            "Admin",
            "User",
            SeedRoles.Admin,
            cancellationToken);

        await CreateUserIfNotExistsAsync(
            _settings.CustomerEmail,
            _settings.CustomerPassword,
            "Demo",
            "Customer",
            SeedRoles.Customer,
            cancellationToken);
    }

    private async Task CreateUserIfNotExistsAsync(
        string email,
        string password,
        string firstName,
        string lastName,
        string role,
        CancellationToken cancellationToken)
    {
        var existingUser = await _userManager.FindByEmailAsync(email);
        if (existingUser is not null)
        {
            return;
        }

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            FirstName = firstName,
            LastName = lastName,
            EmailConfirmed = true,
            IsActive = true,
        };

        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded)
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to create user '{email}': {errors}");
        }

        await _userManager.AddToRoleAsync(user, role);
        _logger.LogInformation("Created user {Email} with role {Role}", email, role);
    }

    private async Task SeedCatalogIfNeededAsync(CancellationToken cancellationToken)
    {
        var productCount = await _context.Products.CountAsync(cancellationToken);
        if (productCount >= _settings.MinCatalogProducts)
        {
            _logger.LogInformation(
                "Catalog already has {Count} products (target {Target}), skipping catalog seed",
                productCount,
                _settings.MinCatalogProducts);
            return;
        }

        var catalogSeeder = new CatalogSeeder(_context, _logger);

        if (productCount > 0)
        {
            _logger.LogWarning(
                "Catalog has {Count} products (below target {Target}), clearing and reseeding",
                productCount,
                _settings.MinCatalogProducts);
            await catalogSeeder.ClearAsync(cancellationToken);
        }

        await catalogSeeder.SeedAsync(cancellationToken);
    }

    private async Task SeedDemoDataAsync(CancellationToken cancellationToken)
    {
        if (!_settings.SeedDemoData)
        {
            return;
        }

        var demoSeeder = new DemoDataSeeder(_context, _userManager, _logger);
        await demoSeeder.SeedAsync(cancellationToken);
    }
}
