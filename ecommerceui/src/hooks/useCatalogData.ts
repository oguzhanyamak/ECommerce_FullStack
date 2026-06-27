import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ecommerceApi } from '@/services/api/ecommerceApi'

export function useCatalogData() {
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: ecommerceApi.products.list })
  const variantsQuery = useQuery({
    queryKey: ['productVariants'],
    queryFn: () => ecommerceApi.productVariants.list(),
  })
  const imagesQuery = useQuery({
    queryKey: ['productImages'],
    queryFn: () => ecommerceApi.productImages.list(),
  })
  const brandsQuery = useQuery({ queryKey: ['brands'], queryFn: ecommerceApi.brands.list })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: ecommerceApi.categories.list })
  const variantTypesQuery = useQuery({ queryKey: ['variantTypes'], queryFn: ecommerceApi.variantTypes.list })
  const variantValuesQuery = useQuery({
    queryKey: ['variantValues'],
    queryFn: () => ecommerceApi.variantValues.list(),
  })

  const isLoading =
    productsQuery.isLoading ||
    variantsQuery.isLoading ||
    imagesQuery.isLoading ||
    brandsQuery.isLoading ||
    categoriesQuery.isLoading ||
    variantTypesQuery.isLoading ||
    variantValuesQuery.isLoading

  const catalog = useMemo(
    () => ({
      products: productsQuery.data ?? [],
      variants: (variantsQuery.data ?? []).map((variant) => ({
        ...variant,
        variantValues: variant.variantValues ?? [],
        variantValueIds: variant.variantValueIds ?? [],
        options: variant.options ?? [],
      })),
      images: imagesQuery.data ?? [],
      brands: brandsQuery.data ?? [],
      categories: categoriesQuery.data ?? [],
      variantTypes: variantTypesQuery.data ?? [],
      variantValues: variantValuesQuery.data ?? [],
    }),
    [
      productsQuery.data,
      variantsQuery.data,
      imagesQuery.data,
      brandsQuery.data,
      categoriesQuery.data,
      variantTypesQuery.data,
      variantValuesQuery.data,
    ],
  )

  return {
    ...catalog,
    isLoading,
    isError: productsQuery.isError,
  }
}
