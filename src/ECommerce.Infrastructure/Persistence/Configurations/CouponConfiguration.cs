using ECommerce.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECommerce.Infrastructure.Persistence.Configurations;

public sealed class CouponConfiguration : IEntityTypeConfiguration<Coupon>
{
    public void Configure(EntityTypeBuilder<Coupon> builder)
    {
        builder.ToTable("Coupons");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Code)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(c => c.Description)
            .HasMaxLength(500);

        builder.Property(c => c.DiscountAmount)
            .HasColumnType("decimal(18,2)");

        builder.Property(c => c.DiscountPercent)
            .HasColumnType("decimal(18,2)");

        builder.Property(c => c.MinPurchase)
            .HasColumnType("decimal(18,2)");

        builder.Property(c => c.MaxUsage);

        builder.Property(c => c.UsedCount);

        builder.Property(c => c.ValidFrom);

        builder.Property(c => c.ValidTo);

        builder.Property(c => c.IsActive);

        builder.HasIndex(c => c.Code).IsUnique();
    }
}