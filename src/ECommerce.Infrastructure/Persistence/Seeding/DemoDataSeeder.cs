using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace ECommerce.Infrastructure.Persistence.Seeding;

internal sealed class DemoDataSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<AppUser> _userManager;
    private readonly ILogger _logger;

    public DemoDataSeeder(
        ApplicationDbContext context,
        UserManager<AppUser> userManager,
        ILogger logger)
    {
        _context = context;
        _userManager = userManager;
        _logger = logger;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (await _context.Orders.AnyAsync(cancellationToken))
        {
            _logger.LogInformation("Demo transactional data already exists, skipping");
            return;
        }

        var customer = await _userManager.FindByEmailAsync("customer@ecommerce.local");
        if (customer is null)
        {
            _logger.LogWarning("Demo customer not found, skipping demo data");
            return;
        }

        await SeedExtraUsersAsync(cancellationToken);

        var address = await SeedAddressAsync(customer.Id, cancellationToken);
        await SeedFavoritesAsync(customer.Id, cancellationToken);
        await SeedCartAsync(customer.Id, cancellationToken);
        await SeedReviewsAsync(customer.Id, cancellationToken);
        await SeedOrdersAsync(customer.Id, address.Id, cancellationToken);

        _logger.LogInformation("Demo transactional data seeded successfully");
    }

    private async Task SeedExtraUsersAsync(CancellationToken cancellationToken)
    {
        var demoUsers = new[]
        {
            ("ayse.yilmaz@ecommerce.local", "Customer123!", "Ayşe", "Yılmaz", Roles.Customer),
            ("mehmet.kaya@ecommerce.local", "Customer123!", "Mehmet", "Kaya", Roles.Customer),
            ("seller@ecommerce.local", "Seller123!", "Demo", "Seller", Roles.Seller),
            ("manager@ecommerce.local", "Manager123!", "Demo", "Manager", Roles.Manager),
        };

        foreach (var (email, password, firstName, lastName, role) in demoUsers)
        {
            if (await _userManager.FindByEmailAsync(email) is not null)
            {
                continue;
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
                throw new InvalidOperationException($"Failed to create demo user '{email}': {errors}");
            }

            await _userManager.AddToRoleAsync(user, role);
            _logger.LogInformation("Created demo user {Email}", email);
        }
    }

    private async Task<Address> SeedAddressAsync(string userId, CancellationToken cancellationToken)
    {
        if (await _context.Addresses.AnyAsync(a => a.UserId == userId, cancellationToken))
        {
            return await _context.Addresses.FirstAsync(a => a.UserId == userId, cancellationToken);
        }

        var address = new Address(
            userId,
            "Ev",
            "Demo Customer",
            "+905551234567",
            "İstanbul",
            "Kadıköy",
            "Caferağa Mah. Moda Cad. No:12",
            "34710",
            "Caferağa Mah. Moda Cad. No:12 Daire:5 Kadıköy/İstanbul",
            true);

        _context.Addresses.Add(address);
        await _context.SaveChangesAsync(cancellationToken);
        return address;
    }

    private async Task SeedFavoritesAsync(string userId, CancellationToken cancellationToken)
    {
        if (await _context.Favorites.AnyAsync(f => f.UserId == userId, cancellationToken))
        {
            return;
        }

        var productIds = await _context.Products
            .OrderBy(p => p.CreatedDate)
            .Select(p => p.Id)
            .Take(8)
            .ToListAsync(cancellationToken);

        foreach (var productId in productIds)
        {
            _context.Favorites.Add(new Favorite(productId, userId));
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedCartAsync(string userId, CancellationToken cancellationToken)
    {
        if (await _context.Carts.AnyAsync(c => c.UserId == userId, cancellationToken))
        {
            return;
        }

        var variants = await _context.ProductVariants
            .Include(v => v.Product)
            .OrderBy(v => v.CreatedDate)
            .Take(3)
            .ToListAsync(cancellationToken);

        if (variants.Count == 0)
        {
            return;
        }

        var cart = new Cart(userId);
        _context.Carts.Add(cart);
        await _context.SaveChangesAsync(cancellationToken);

        var quantities = new[] { 1, 2, 1 };
        for (var i = 0; i < variants.Count; i++)
        {
            _context.CartItems.Add(new CartItem(cart.Id, variants[i].Id, quantities[i]));
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedReviewsAsync(string userId, CancellationToken cancellationToken)
    {
        if (await _context.Reviews.AnyAsync(cancellationToken))
        {
            return;
        }

        var products = await _context.Products
            .OrderBy(p => p.Name)
            .Take(12)
            .ToListAsync(cancellationToken);

        var reviewTemplates = new[]
        {
            (5, "Mükemmel ürün", "Beklentimin üzerinde, hızlı kargo ile geldi."),
            (4, "Memnun kaldım", "Kaliteli ve fiyat performans açısından iyi."),
            (5, "Tavsiye ederim", "Arkadaşlarıma da önerdim, sorunsuz alışveriş."),
            (4, "Güzel", "Paketleme özenli, ürün açıklamayla uyumlu."),
            (3, "İdare eder", "Genel olarak iyi ama kargo bir gün gecikti."),
            (5, "Harika", "Tam aradığım ürün, tekrar alırım."),
            (4, "Kaliteli", "Marka güvencesi hissediliyor."),
            (5, "Süper", "Kampanyalı fiyata aldım, çok memnunum."),
            (4, "Beğendim", "Kullanımı kolay, tasarım şık."),
            (5, "On numara", "Kesinlikle tavsiye ediyorum."),
            (4, "İyi", "Fiyatına göre çok iyi bir seçim."),
            (5, "Müthiş", "Aileme de sipariş vereceğim."),
        };

        for (var i = 0; i < products.Count && i < reviewTemplates.Length; i++)
        {
            var (rating, title, comment) = reviewTemplates[i];
            var review = new Review(products[i].Id, userId, rating, title, comment);
            review.Approve();
            _context.Reviews.Add(review);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private async Task SeedOrdersAsync(string userId, Guid addressId, CancellationToken cancellationToken)
    {
        var variants = await _context.ProductVariants
            .Include(v => v.VariantValues)
            .Include(v => v.Product)
            .OrderBy(v => v.Price)
            .Take(6)
            .ToListAsync(cancellationToken);

        if (variants.Count < 3)
        {
            return;
        }

        var coupon = await _context.Coupons.FirstOrDefaultAsync(c => c.Code == "WELCOME10", cancellationToken);

        await CreateOrderAsync(
            userId,
            addressId,
            null,
            [variants[0], variants[1]],
            [1, 1],
            OrderStatus.Delivered,
            "ORD-2024-00001",
            cancellationToken);

        await CreateOrderAsync(
            userId,
            addressId,
            null,
            [variants[2], variants[3]],
            [1, 2],
            OrderStatus.Shipped,
            "ORD-2024-00002",
            cancellationToken);

        await CreateOrderAsync(
            userId,
            addressId,
            coupon?.Id,
            [variants[4]],
            [1],
            OrderStatus.Preparing,
            "ORD-2024-00003",
            cancellationToken);
    }

    private async Task CreateOrderAsync(
        string userId,
        Guid addressId,
        Guid? couponId,
        IReadOnlyList<ProductVariant> variants,
        IReadOnlyList<int> quantities,
        OrderStatus status,
        string orderNumber,
        CancellationToken cancellationToken)
    {
        var subTotal = 0m;
        for (var i = 0; i < variants.Count; i++)
        {
            var unit = variants[i].DiscountPrice ?? variants[i].Price;
            subTotal += unit * quantities[i];
        }

        decimal? discountAmount = null;
        if (couponId.HasValue)
        {
            var coupon = await _context.Coupons.FirstAsync(c => c.Id == couponId.Value, cancellationToken);
            discountAmount = subTotal * (coupon.DiscountPercent ?? 0) / 100m;
            if (coupon.DiscountAmount.HasValue)
            {
                discountAmount = coupon.DiscountAmount;
            }
        }

        var total = subTotal - (discountAmount ?? 0);

        var order = new Order(
            orderNumber,
            userId,
            addressId,
            couponId,
            subTotal,
            discountAmount,
            total,
            "Demo sipariş");

        order.UpdateStatus(status);
        _context.Orders.Add(order);
        await _context.SaveChangesAsync(cancellationToken);

        for (var i = 0; i < variants.Count; i++)
        {
            var variant = variants[i];
            var variantInfo = string.Join(", ", variant.VariantValues.Select(v => v.Value));
            var orderItem = new OrderItem(
                order.Id,
                variant.Id,
                variant.Product!.Name,
                variant.Sku,
                string.IsNullOrWhiteSpace(variantInfo) ? null : variantInfo,
                variant.Price,
                variant.DiscountPrice,
                quantities[i]);

            _context.OrderItems.Add(orderItem);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}
