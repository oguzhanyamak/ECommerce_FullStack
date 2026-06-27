using ECommerce.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECommerce.Infrastructure.Persistence.Configurations;

public sealed class ProductVariantConfiguration : IEntityTypeConfiguration<ProductVariant>
{
    public void Configure(EntityTypeBuilder<ProductVariant> builder)
    {
        builder.ToTable("ProductVariants");

        builder.HasKey(pv => pv.Id);

        builder.Property(pv => pv.Sku)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(pv => pv.Barcode)
            .HasMaxLength(100);

        builder.Property(pv => pv.Price)
            .HasColumnType("decimal(18,2)");

        builder.Property(pv => pv.DiscountPrice)
            .HasColumnType("decimal(18,2)");

        builder.Property(pv => pv.Weight)
            .HasColumnType("decimal(18,2)");

        builder.Property(pv => pv.Dimensions)
            .HasMaxLength(100);

        builder.Property(pv => pv.Image)
            .HasMaxLength(500);

        builder.Property(pv => pv.Status)
            .HasConversion<int>();

        builder.HasOne(pv => pv.Product)
            .WithMany(p => p.Variants)
            .HasForeignKey(pv => pv.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(pv => pv.VariantValues)
            .WithMany(vv => vv.ProductVariants)
            .UsingEntity<ProductVariantVariantValue>(
                j => j.HasOne(pvv => pvv.VariantValue)
                    .WithMany()
                    .HasForeignKey(pvv => pvv.VariantValueId),
                j => j.HasOne(pvv => pvv.ProductVariant)
                    .WithMany()
                    .HasForeignKey(pvv => pvv.ProductVariantId)
                    .IsRequired(false),
                j =>
                {
                    j.ToTable("ProductVariantVariantValues");
                    j.HasKey(pvv => new { pvv.ProductVariantId, pvv.VariantValueId });
                });

        builder.HasIndex(pv => pv.Sku).IsUnique();
    }
}