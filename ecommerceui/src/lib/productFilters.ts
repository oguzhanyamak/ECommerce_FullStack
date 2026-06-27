import type { BrandDto, CategoryDto, ProductDto, ProductVariantDto } from '@/types/api'
import { VariantStatus } from '@/types/api'
import { getBrandName, getCategoryName, getProductPriceInfo, getPublishedProducts } from '@/lib/productDisplay'

export type GenderFilter = 'Kadın' | 'Erkek' | 'Unisex'

export interface PriceRangeOption {
  id: string
  label: string
  min: number
  max: number | null
}

export const PRICE_RANGE_OPTIONS: PriceRangeOption[] = [
  { id: '0-500', label: '500 TL altı', min: 0, max: 500 },
  { id: '500-2000', label: '500 – 2.000 TL', min: 500, max: 2000 },
  { id: '2000-10000', label: '2.000 – 10.000 TL', min: 2000, max: 10000 },
  { id: '10000-50000', label: '10.000 – 50.000 TL', min: 10000, max: 50000 },
  { id: '50000+', label: '50.000 TL üzeri', min: 50000, max: null },
]

export interface ProductFilterState {
  search: string
  categoryIds: string[]
  brandIds: string[]
  genders: GenderFilter[]
  sizes: string[]
  colors: string[]
  priceRangeIds: string[]
  inStockOnly: boolean
  onSaleOnly: boolean
}

export const emptyProductFilters: ProductFilterState = {
  search: '',
  categoryIds: [],
  brandIds: [],
  genders: [],
  sizes: [],
  colors: [],
  priceRangeIds: [],
  inStockOnly: false,
  onSaleOnly: false,
}

export function countActiveFilters(filters: ProductFilterState) {
  return (
    filters.categoryIds.length +
    filters.brandIds.length +
    filters.genders.length +
    filters.sizes.length +
    filters.colors.length +
    filters.priceRangeIds.length +
    (filters.inStockOnly ? 1 : 0) +
    (filters.onSaleOnly ? 1 : 0)
  )
}

export function getProductGender(categoryId: string, categories: CategoryDto[]): GenderFilter {
  const category = categories.find((item) => item.id === categoryId)
  if (!category) return 'Unisex'

  const slugs: string[] = []
  let current: CategoryDto | undefined = category

  while (current) {
    slugs.push(current.slug)
    current = current.parentId ? categories.find((item) => item.id === current!.parentId!) : undefined
  }

  const slugText = slugs.join(' ')
  if (slugText.includes('kadin')) return 'Kadın'
  if (slugText.includes('erkek')) return 'Erkek'
  return 'Unisex'
}

function getDescendantCategoryIds(categoryId: string, categories: CategoryDto[]): string[] {
  const ids = [categoryId]
  for (const child of categories.filter((category) => category.parentId === categoryId)) {
    ids.push(...getDescendantCategoryIds(child.id, categories))
  }
  return ids
}

function getProductVariants(variants: ProductVariantDto[], productId: string) {
  return variants.filter(
    (variant) => variant.productId === productId && variant.status === VariantStatus.Active,
  )
}

function productMatchesPriceRanges(
  productId: string,
  variants: ProductVariantDto[],
  priceRangeIds: string[],
) {
  if (priceRangeIds.length === 0) return true

  const productVariants = getProductVariants(variants, productId)
  if (productVariants.length === 0) return false

  const minPrice = Math.min(...productVariants.map((variant) => variant.discountPrice ?? variant.price))

  return priceRangeIds.some((rangeId) => {
    const range = PRICE_RANGE_OPTIONS.find((item) => item.id === rangeId)
    if (!range) return false
    if (minPrice < range.min) return false
    if (range.max != null && minPrice >= range.max) return false
    return true
  })
}

function productMatchesVariantValues(
  productId: string,
  variants: ProductVariantDto[],
  selectedValues: string[],
) {
  if (selectedValues.length === 0) return true

  const productVariants = getProductVariants(variants, productId)
  const values = new Set(productVariants.flatMap((variant) => variant.variantValues ?? []))
  return selectedValues.some((value) => values.has(value))
}

export function filterProducts(
  products: ProductDto[],
  variants: ProductVariantDto[],
  brands: BrandDto[],
  categories: CategoryDto[],
  filters: ProductFilterState,
) {
  let result = getPublishedProducts(products)

  if (filters.categoryIds.length > 0) {
    const allowedCategoryIds = new Set<string>()
    for (const categoryId of filters.categoryIds) {
      getDescendantCategoryIds(categoryId, categories).forEach((id) => allowedCategoryIds.add(id))
    }
    result = result.filter((product) => allowedCategoryIds.has(product.categoryId))
  }

  if (filters.brandIds.length > 0) {
    result = result.filter((product) => filters.brandIds.includes(product.brandId))
  }

  if (filters.genders.length > 0) {
    result = result.filter((product) => filters.genders.includes(getProductGender(product.categoryId, categories)))
  }

  if (filters.sizes.length > 0) {
    result = result.filter((product) => productMatchesVariantValues(product.id, variants, filters.sizes))
  }

  if (filters.colors.length > 0) {
    result = result.filter((product) => productMatchesVariantValues(product.id, variants, filters.colors))
  }

  if (filters.priceRangeIds.length > 0) {
    result = result.filter((product) => productMatchesPriceRanges(product.id, variants, filters.priceRangeIds))
  }

  if (filters.inStockOnly) {
    result = result.filter((product) => getProductPriceInfo(variants, product.id)?.inStock)
  }

  if (filters.onSaleOnly) {
    result = result.filter((product) => getProductPriceInfo(variants, product.id)?.hasDiscount)
  }

  if (filters.search.trim()) {
    const query = filters.search.toLowerCase()
    result = result.filter((product) => {
      const brandName = getBrandName(brands, product.brandId)?.toLowerCase() ?? ''
      const categoryName = getCategoryName(categories, product.categoryId)?.toLowerCase() ?? ''
      return `${product.name} ${product.description} ${brandName} ${categoryName}`.toLowerCase().includes(query)
    })
  }

  return result
}

export function getAvailableFilterOptions(
  products: ProductDto[],
  variants: ProductVariantDto[],
  categories: CategoryDto[],
  variantValuesByType: Record<string, string[]>,
) {
  const published = getPublishedProducts(products)
  const publishedIds = new Set(published.map((product) => product.id))

  const usedSizes = new Set<string>()
  const usedColors = new Set<string>()

  for (const variant of variants) {
    if (!publishedIds.has(variant.productId)) continue
    for (const value of variant.variantValues ?? []) {
      if (variantValuesByType.Beden?.includes(value)) usedSizes.add(value)
      if (variantValuesByType.Renk?.includes(value)) usedColors.add(value)
    }
  }

  const usedGenders = new Set<GenderFilter>()
  for (const product of published) {
    usedGenders.add(getProductGender(product.categoryId, categories))
  }

  return {
    sizes: [...usedSizes].sort((a, b) => a.localeCompare(b, 'tr')),
    colors: [...usedColors].sort((a, b) => a.localeCompare(b, 'tr')),
    genders: [...usedGenders].sort((a, b) => a.localeCompare(b, 'tr')) as GenderFilter[],
  }
}
