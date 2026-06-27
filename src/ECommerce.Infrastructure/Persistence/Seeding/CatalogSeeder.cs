using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ECommerce.Infrastructure.Persistence.Seeding;

internal sealed class CatalogSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger _logger;

    public CatalogSeeder(ApplicationDbContext context, ILogger logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        var categoryBySlug = await SeedCategoriesAsync(cancellationToken);
        var brandBySlug = await SeedBrandsAsync(cancellationToken);
        var variantValueByName = await SeedVariantTypesAsync(cancellationToken);

        await SeedProductsAsync(categoryBySlug, brandBySlug, variantValueByName, cancellationToken);
        await SeedCouponsAsync(cancellationToken);

        _logger.LogInformation(
            "Catalog seeded: {Categories} categories, {Brands} brands, {Products} products",
            categoryBySlug.Count,
            brandBySlug.Count,
            CatalogSeedDefinitions.Products.Count);
    }

    public async Task ClearAsync(CancellationToken cancellationToken = default)
    {
        await _context.OrderItems.ExecuteDeleteAsync(cancellationToken);
        await _context.Orders.ExecuteDeleteAsync(cancellationToken);
        await _context.CartItems.ExecuteDeleteAsync(cancellationToken);
        await _context.Carts.ExecuteDeleteAsync(cancellationToken);
        await _context.Favorites.ExecuteDeleteAsync(cancellationToken);
        await _context.Reviews.ExecuteDeleteAsync(cancellationToken);
        await _context.ProductImages.ExecuteDeleteAsync(cancellationToken);

        await _context.Database.ExecuteSqlRawAsync(
            "DELETE FROM [ProductVariantVariantValues]", cancellationToken);

        await _context.ProductVariants.ExecuteDeleteAsync(cancellationToken);
        await _context.Products.ExecuteDeleteAsync(cancellationToken);
        await _context.VariantValues.ExecuteDeleteAsync(cancellationToken);
        await _context.VariantTypes.ExecuteDeleteAsync(cancellationToken);
        await _context.Coupons.ExecuteDeleteAsync(cancellationToken);
        await _context.Brands.ExecuteDeleteAsync(cancellationToken);

        await _context.Categories
            .Where(c => c.ParentId != null)
            .ExecuteDeleteAsync(cancellationToken);
        await _context.Categories.ExecuteDeleteAsync(cancellationToken);

        _logger.LogInformation("Existing catalog data cleared for reseed");
    }

    private async Task<Dictionary<string, Category>> SeedCategoriesAsync(CancellationToken cancellationToken)
    {
        var roots = CatalogSeedDefinitions.Categories
            .Where(c => c.ParentSlug is null)
            .ToList();

        var children = CatalogSeedDefinitions.Categories
            .Where(c => c.ParentSlug is not null)
            .ToList();

        var map = new Dictionary<string, Category>();

        foreach (var def in roots)
        {
            var category = new Category(def.Name, def.Slug, def.Order, null);
            map[def.Slug] = category;
            _context.Categories.Add(category);
        }

        await _context.SaveChangesAsync(cancellationToken);

        foreach (var def in children)
        {
            var parent = map[def.ParentSlug!];
            var category = new Category(def.Name, def.Slug, def.Order, null, parent.Id);
            map[def.Slug] = category;
            _context.Categories.Add(category);
        }

        await _context.SaveChangesAsync(cancellationToken);
        return map;
    }

    private async Task<Dictionary<string, Brand>> SeedBrandsAsync(CancellationToken cancellationToken)
    {
        var map = new Dictionary<string, Brand>();

        foreach (var def in CatalogSeedDefinitions.Brands)
        {
            var brand = new Brand(def.Name, def.Slug, def.Description, null);
            map[def.Slug] = brand;
            _context.Brands.Add(brand);
        }

        await _context.SaveChangesAsync(cancellationToken);
        return map;
    }

    private async Task<Dictionary<string, VariantValue>> SeedVariantTypesAsync(CancellationToken cancellationToken)
    {
        var map = new Dictionary<string, VariantValue>(StringComparer.OrdinalIgnoreCase);

        foreach (var (typeName, values) in CatalogSeedDefinitions.VariantTypes)
        {
            var variantType = new VariantType(typeName);
            _context.VariantTypes.Add(variantType);
            await _context.SaveChangesAsync(cancellationToken);

            foreach (var valueName in values)
            {
                var variantValue = new VariantValue(variantType.Id, valueName);
                _context.VariantValues.Add(variantValue);
                map[valueName] = variantValue;
            }
        }

        await _context.SaveChangesAsync(cancellationToken);
        return map;
    }

    private async Task SeedProductsAsync(
        Dictionary<string, Category> categoryBySlug,
        Dictionary<string, Brand> brandBySlug,
        Dictionary<string, VariantValue> variantValueByName,
        CancellationToken cancellationToken)
    {
        foreach (var def in CatalogSeedDefinitions.Products)
        {
            if (!brandBySlug.TryGetValue(def.BrandSlug, out var brand))
            {
                throw new InvalidOperationException($"Unknown brand slug '{def.BrandSlug}' for product '{def.Name}'");
            }

            if (!categoryBySlug.TryGetValue(def.CategorySlug, out var category))
            {
                throw new InvalidOperationException($"Unknown category slug '{def.CategorySlug}' for product '{def.Name}'");
            }

            var product = new Product(def.Name, def.Slug, def.Description, brand.Id, category.Id);
            product.Update(
                def.Name,
                def.Slug,
                def.Description,
                def.ShortDescription,
                brand.Id,
                category.Id,
                def.Status);

            _context.Products.Add(product);
            await _context.SaveChangesAsync(cancellationToken);

            _context.ProductImages.Add(
                new ProductImage(
                    product.Id,
                    $"https://picsum.photos/seed/{def.Slug}/800/800",
                    def.Name,
                    1,
                    true));

            foreach (var variantDef in def.Variants)
            {
                var variant = new ProductVariant(product.Id, variantDef.Sku, variantDef.Price, variantDef.Stock);
                if (variantDef.DiscountPrice.HasValue)
                {
                    variant.Update(
                        variantDef.Sku,
                        null,
                        variantDef.Price,
                        variantDef.DiscountPrice,
                        variantDef.Stock,
                        null,
                        null,
                        null,
                        VariantStatus.Active);
                }

                foreach (var valueName in variantDef.VariantValues)
                {
                    if (!variantValueByName.TryGetValue(valueName, out var variantValue))
                    {
                        throw new InvalidOperationException(
                            $"Unknown variant value '{valueName}' for product '{def.Name}'");
                    }

                    variant.VariantValues.Add(variantValue);
                }

                _context.ProductVariants.Add(variant);
            }
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedCouponsAsync(CancellationToken cancellationToken)
    {
        var validFrom = DateTime.UtcNow.AddMonths(-1);
        var validTo = DateTime.UtcNow.AddYears(1);

        foreach (var (code, description, amount, percent, minPurchase) in CatalogSeedDefinitions.Coupons)
        {
            var coupon = new Coupon(code, amount, percent, minPurchase, 1000, validFrom, validTo);
            coupon.Update(code, description, amount, percent, minPurchase, 1000, validFrom, validTo, true);
            _context.Coupons.Add(coupon);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}
