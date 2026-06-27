import { useMemo, useState } from 'react'
import type { BrandDto, CategoryDto, ProductDto, ProductVariantDto, VariantTypeDto, VariantValueDto } from '@/types/api'
import {
  countActiveFilters,
  emptyProductFilters,
  filterProducts,
  getAvailableFilterOptions,
  type ProductFilterState,
} from '@/lib/productFilters'

interface UseProductFiltersParams {
  products: ProductDto[]
  variants: ProductVariantDto[]
  brands: BrandDto[]
  categories: CategoryDto[]
  variantTypes: VariantTypeDto[]
  variantValues: VariantValueDto[]
}

export function useProductFilters({
  products,
  variants,
  brands,
  categories,
  variantTypes,
  variantValues,
}: UseProductFiltersParams) {
  const [filters, setFilters] = useState<ProductFilterState>(emptyProductFilters)

  const variantValuesByType = useMemo(() => {
    const map: Record<string, string[]> = {}
    for (const type of variantTypes) {
      map[type.name] = variantValues
        .filter((value) => value.variantTypeId === type.id)
        .map((value) => value.value)
    }
    return map
  }, [variantTypes, variantValues])

  const filteredProducts = useMemo(
    () => filterProducts(products, variants, brands, categories, filters),
    [products, variants, brands, categories, filters],
  )

  const availableOptions = useMemo(
    () => getAvailableFilterOptions(products, variants, categories, variantValuesByType),
    [products, variants, categories, variantValuesByType],
  )

  const toggleArrayFilter = <K extends keyof ProductFilterState>(
    key: K,
    value: ProductFilterState[K] extends Array<infer U> ? U : never,
  ) => {
    setFilters((current) => {
      const list = current[key] as unknown as Array<typeof value>
      const exists = list.includes(value)
      return {
        ...current,
        [key]: exists ? list.filter((item) => item !== value) : [...list, value],
      }
    })
  }

  const setBooleanFilter = (key: 'inStockOnly' | 'onSaleOnly', value: boolean) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const setSearch = (search: string) => {
    setFilters((current) => ({ ...current, search }))
  }

  const clearFilters = () => {
    setFilters(emptyProductFilters)
  }

  const activeFilterCount = countActiveFilters(filters)

  const leafCategories = useMemo(
    () =>
      categories
        .filter((category) => category.isActive)
        .filter((category) => !categories.some((child) => child.parentId === category.id))
        .sort((a, b) => a.name.localeCompare(b.name, 'tr')),
    [categories],
  )

  const activeBrands = useMemo(
    () => brands.filter((brand) => brand.isActive).sort((a, b) => a.name.localeCompare(b.name, 'tr')),
    [brands],
  )

  return {
    filters,
    filteredProducts,
    activeFilterCount,
    availableOptions,
    leafCategories,
    activeBrands,
    toggleArrayFilter,
    setBooleanFilter,
    setSearch,
    clearFilters,
  }
}
