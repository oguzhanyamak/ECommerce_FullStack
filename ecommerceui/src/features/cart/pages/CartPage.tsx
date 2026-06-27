import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { routes } from '@/constants/routes'
import { formatCurrency } from '@/lib/formatters'
import { productImagePlaceholder } from '@/lib/productDisplay'
import { ecommerceApi } from '@/services/api/ecommerceApi'

export function CartPage() {
  const queryClient = useQueryClient()
  const cartQuery = useQuery({ queryKey: ['cart'], queryFn: ecommerceApi.carts.getMine })
  const variantsQuery = useQuery({
    queryKey: ['productVariants'],
    queryFn: () => ecommerceApi.productVariants.list(),
  })
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: ecommerceApi.products.list })
  const imagesQuery = useQuery({
    queryKey: ['productImages'],
    queryFn: () => ecommerceApi.productImages.list(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity: itemQuantity }: { id: string; quantity: number }) =>
      ecommerceApi.carts.updateItem(id, { quantity: itemQuantity }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const removeMutation = useMutation({
    mutationFn: ecommerceApi.carts.removeItem,
    onSuccess: async () => {
      toast.success('Ürün sepetten kaldırıldı')
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  const items = cartQuery.data?.items ?? []
  const isLoading = cartQuery.isLoading

  const getItemDetails = (variantId: string) => {
    const variant = variantsQuery.data?.find((item) => item.id === variantId)
    const product = productsQuery.data?.find((item) => item.id === variant?.productId)
    const image = imagesQuery.data?.find((item) => item.productId === product?.id && item.isMain)
      ?? imagesQuery.data?.find((item) => item.productId === product?.id)

    return { variant, product, image }
  }

  const shipping = (cartQuery.data?.total ?? 0) >= 1500 ? 0 : 49.99
  const grandTotal = (cartQuery.data?.total ?? 0) + shipping

  return (
    <StoreContainer className="py-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Sepetim</h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Sepetiniz boş</h2>
          <p className="mt-2 text-muted-foreground">Alışverişe başlamak için ürünleri keşfedin.</p>
          <Button asChild className="mt-6 rounded-full px-8">
            <Link to={routes.products}>Alışverişe Başla</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item) => {
              const { variant, product, image } = getItemDetails(item.productVariantId)
              return (
                <div
                  key={item.id}
                  className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:items-center"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-24">
                    <img
                      src={image?.url ?? productImagePlaceholder(product?.name ?? 'product')}
                      alt={product?.name ?? 'Ürün'}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      {product ? (
                        <Link
                          to={`${routes.products}/${product.id}`}
                          className="font-semibold hover:text-primary"
                        >
                          {product.name}
                        </Link>
                      ) : (
                        <span className="font-semibold">Ürün</span>
                      )}
                      {variant ? (
                        <p className="text-sm text-muted-foreground">SKU: {variant.sku}</p>
                      ) : null}
                      <p className="text-sm font-medium">{formatCurrency(item.unitPrice)}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center rounded-full border border-border">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() =>
                            item.quantity > 1 &&
                            updateMutation.mutate({ id: item.id, quantity: item.quantity - 1 })
                          }
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="min-w-[80px] text-right font-semibold">{formatCurrency(item.lineTotal)}</div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeMutation.mutate(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold">Sipariş Özeti</h2>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ara toplam</span>
                <span>{formatCurrency(cartQuery.data?.total ?? 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Kargo</span>
                <span>{shipping === 0 ? 'Ücretsiz' : formatCurrency(shipping)}</span>
              </div>
              {(cartQuery.data?.total ?? 0) < 1500 ? (
                <p className="text-xs text-muted-foreground">
                  1.500 TL üzeri siparişlerde kargo ücretsiz
                </p>
              ) : null}
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Toplam</span>
              <span className="text-primary">{formatCurrency(grandTotal)}</span>
            </div>
            <Button asChild size="lg" className="w-full rounded-full">
              <Link to={routes.customer.checkout}>Ödemeye Geç</Link>
            </Button>
            <Button asChild variant="outline" className="w-full rounded-full">
              <Link to={routes.products}>Alışverişe Devam Et</Link>
            </Button>
          </aside>
        </div>
      )}
    </StoreContainer>
  )
}
