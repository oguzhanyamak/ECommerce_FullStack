namespace ECommerce.Infrastructure.Persistence.Seeding;

public sealed class SeedSettings
{
    public const string SectionName = "SeedSettings";

    public bool Enabled { get; set; }

    public bool SeedDemoData { get; set; } = true;

    public int MinCatalogProducts { get; set; } = 50;

    public string AdminEmail { get; set; } = "admin@ecommerce.local";

    public string AdminPassword { get; set; } = "Admin123!";

    public string CustomerEmail { get; set; } = "customer@ecommerce.local";

    public string CustomerPassword { get; set; } = "Customer123!";
}
