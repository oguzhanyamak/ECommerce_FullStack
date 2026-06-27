import type { BrandDto, CategoryDto, ProductDto, ProductImageDto, ProductVariantDto } from '@/types/api'
import { ProductStatus, VariantStatus } from '@/types/api'

export function getProductMainImage(images: ProductImageDto[], productId: string) {
  const productImages = images
    .filter((image) => image.productId === productId)
    .sort((a, b) => a.displayOrder - b.displayOrder)

  return productImages.find((image) => image.isMain) ?? productImages[0] ?? null
}

export function getProductVariants(variants: ProductVariantDto[], productId: string) {
  return variants.filter(
    (variant) => variant.productId === productId && variant.status === VariantStatus.Active,
  )
}

export function getProductPriceInfo(variants: ProductVariantDto[], productId: string) {
  const productVariants = getProductVariants(variants, productId)
  if (!productVariants.length) return null

  const salePrices = productVariants.map((variant) => variant.discountPrice ?? variant.price)
  const listPrices = productVariants.map((variant) => variant.price)
  const minSale = Math.min(...salePrices)
  const maxSale = Math.max(...salePrices)
  const minList = Math.min(...listPrices)
  const hasDiscount = productVariants.some(
    (variant) => variant.discountPrice != null && variant.discountPrice < variant.price,
  )

  return {
    minPrice: minSale,
    maxPrice: maxSale,
    listPrice: hasDiscount ? minList : null,
    hasDiscount,
    inStock: productVariants.some((variant) => variant.stock > 0),
  }
}

export function getBrandName(brands: BrandDto[], brandId: string) {
  return brands.find((brand) => brand.id === brandId)?.name ?? null
}

export function getCategoryName(categories: CategoryDto[], categoryId: string) {
  return categories.find((category) => category.id === categoryId)?.name ?? null
}

export function getPublishedProducts(products: ProductDto[]) {
  return products.filter((product) => product.status === ProductStatus.Published)
}

export function productImagePlaceholder(name: string) {
  const seed = encodeURIComponent(name.slice(0, 24))
  return `https://picsum.photos/seed/${seed}/600/750`
}

export function formatPriceRange(minPrice: number, maxPrice: number, format: (value: number) => string) {
  if (minPrice === maxPrice) return format(minPrice)
  return `${format(minPrice)} – ${format(maxPrice)}`
}
