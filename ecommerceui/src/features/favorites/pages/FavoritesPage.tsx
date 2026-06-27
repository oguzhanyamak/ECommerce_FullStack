import { Heart } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ProductCard } from '@/components/cards/ProductCard'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { routes } from '@/constants/routes'
import { useCatalogData } from '@/hooks/useCatalogData'
import { ecommerceApi } from '@/services/api/ecommerceApi'

export function FavoritesPage() {
  const queryClient = useQueryClient()
  const favoritesQuery = useQuery({ queryKey: ['favorites'], queryFn: ecommerceApi.favorites.list })
  const { products, variants, images, brands, isLoading: catalogLoading } = useCatalogData()

  const removeMutation = useMutation({
    mutationFn: ecommerceApi.favorites.remove,
    onSuccess: async () => {
      toast.success('Favorilerden kaldırıldı')
      await queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
  })

  const addToCartMutation = useMutation({
    mutationFn: ecommerceApi.carts.addItem,
    onSuccess: async () => {
      toast.success('Sepete eklendi')
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: () => toast.error('Sepete eklenemedi.'),
  })

  const favoriteProductIds = new Set(
    favoritesQuery.data?.map((item) => item.productId).filter(Boolean) as string[],
  )
  const favoriteProducts = products.filter((product) => favoriteProductIds.has(product.id))

  const isLoading = favoritesQuery.isLoading || catalogLoading

  return (
    <StoreContainer className="py-8">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Favorilerim</h1>
        <p className="text-muted-foreground">
          {isLoading ? 'Yükleniyor...' : `${favoriteProducts.length} favori ürün`}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : favoriteProducts.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {favoriteProducts.map((product) => {
            const favoriteItem = favoritesQuery.data?.find((item) => item.productId === product.id)
            return (
              <ProductCard
                key={product.id}
                product={product}
                variants={variants}
                images={images}
                brands={brands}
                isFavorite
                onToggleFavorite={() => favoriteItem && removeMutation.mutate(favoriteItem.id)}
                onAddToCart={(variantId) =>
                  addToCartMutation.mutate({ productVariantId: variantId, quantity: 1 })
                }
              />
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <Heart className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Henüz favori ürününüz yok</h2>
          <p className="mt-2 text-muted-foreground">Beğendiğiniz ürünleri favorilere ekleyin.</p>
          <Button asChild className="mt-6 rounded-full px-8">
            <Link to={routes.products}>Ürünleri Keşfet</Link>
          </Button>
        </div>
      )}
    </StoreContainer>
  )
}
