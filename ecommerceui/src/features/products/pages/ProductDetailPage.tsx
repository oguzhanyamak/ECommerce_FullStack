import type { ReactNode } from 'react'
import { Heart, Minus, Plus, ShieldCheck, Star, Truck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { routes } from '@/constants/routes'
import { formatCurrency } from '@/lib/formatters'
import {
  getBrandName,
  getCategoryName,
  getProductVariants,
  productImagePlaceholder,
} from '@/lib/productDisplay'
import {
  buildVariantOptionGroups,
  findVariantBySelection,
  formatVariantLabel,
  getInitialSelection,
} from '@/lib/variantSelection'
import { cn } from '@/lib/utils'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { VariantOptionPicker } from '@/components/products/VariantOptionPicker'
import { useCustomerActions } from '@/hooks/useCustomerActions'
import { useAuthStore } from '@/stores/authStore'

export function ProductDetailPage() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const { addToCart, toggleFavorite, isFavorite } = useCustomerActions()
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [optionSelection, setOptionSelection] = useState<Record<string, string>>({})
  const [cartQuantity, setCartQuantity] = useState(1)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const productQuery = useQuery({
    queryKey: ['products', id],
    queryFn: () => ecommerceApi.products.getById(id),
    enabled: Boolean(id),
  })
  const variantsQuery = useQuery({
    queryKey: ['productVariants', id],
    queryFn: () => ecommerceApi.productVariants.list(id),
    enabled: Boolean(id),
  })
  const imagesQuery = useQuery({
    queryKey: ['productImages', id],
    queryFn: () => ecommerceApi.productImages.list(id),
    enabled: Boolean(id),
  })
  const reviewsQuery = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => ecommerceApi.reviews.list(id, true),
    enabled: Boolean(id),
  })
  const brandsQuery = useQuery({ queryKey: ['brands'], queryFn: ecommerceApi.brands.list })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: ecommerceApi.categories.list })

  const reviewMutation = useMutation({
    mutationFn: ecommerceApi.reviews.create,
    onSuccess: async () => {
      toast.success('Yorumunuz gönderildi')
      setReviewTitle('')
      setReviewComment('')
      await queryClient.invalidateQueries({ queryKey: ['reviews', id] })
    },
  })

  const activeVariants = useMemo(() => {
    if (!productQuery.data) return []
    return getProductVariants(variantsQuery.data ?? [], productQuery.data.id).map((variant) => ({
      ...variant,
      variantValues: variant.variantValues ?? [],
      variantValueIds: variant.variantValueIds ?? [],
      options: variant.options ?? [],
    }))
  }, [variantsQuery.data, productQuery.data])

  const optionGroups = useMemo(() => buildVariantOptionGroups(activeVariants), [activeVariants])

  useEffect(() => {
    if (activeVariants.length === 0 || optionGroups.length === 0) return
    setOptionSelection(getInitialSelection(activeVariants, optionGroups))
  }, [activeVariants, optionGroups])

  const selectedVariant = useMemo(
    () => findVariantBySelection(activeVariants, optionSelection, optionGroups),
    [activeVariants, optionSelection, optionGroups],
  )

  const productImages = useMemo(() => {
    const images = imagesQuery.data ?? []
    if (images.length > 0) return images.sort((a, b) => a.displayOrder - b.displayOrder)
    if (productQuery.data) {
      return [{ id: 'placeholder', url: productImagePlaceholder(productQuery.data.name), altText: productQuery.data.name, displayOrder: 0, isMain: true }]
    }
    return []
  }, [imagesQuery.data, productQuery.data])

  const currentImage = productImages[selectedImageIndex] ?? productImages[0]
  const brandName = productQuery.data ? getBrandName(brandsQuery.data ?? [], productQuery.data.brandId) : null
  const categoryName = productQuery.data
    ? getCategoryName(categoriesQuery.data ?? [], productQuery.data.categoryId)
    : null

  const salePrice = selectedVariant?.discountPrice ?? selectedVariant?.price
  const listPrice = selectedVariant?.discountPrice ? selectedVariant.price : null
  const inStock = (selectedVariant?.stock ?? 0) > 0

  if (productQuery.isLoading) {
    return (
      <StoreContainer className="py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </StoreContainer>
    )
  }

  if (!productQuery.data) {
    return (
      <StoreContainer className="py-20 text-center">
        <h1 className="text-2xl font-bold">Ürün bulunamadı</h1>
        <Button asChild className="mt-4">
          <Link to={routes.products}>Ürünlere Dön</Link>
        </Button>
      </StoreContainer>
    )
  }

  const product = productQuery.data

  const handleOptionSelect = (typeName: string, value: string) => {
    setOptionSelection((current) => ({ ...current, [typeName]: value }))
  }

  return (
    <StoreContainer className="py-8">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link to={routes.home} className="hover:text-foreground">
          Ana Sayfa
        </Link>
        <span className="mx-2">/</span>
        <Link to={routes.products} className="hover:text-foreground">
          Ürünler
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border/70 bg-muted">
            <img
              src={currentImage?.url ?? productImagePlaceholder(product.name)}
              alt={currentImage?.altText ?? product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {productImages.length > 1 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {productImages.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={cn(
                    'h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors',
                    selectedImageIndex === index ? 'border-primary' : 'border-border',
                  )}
                >
                  <img src={image.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            {brandName ? (
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">{brandName}</p>
            ) : null}
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            {categoryName ? <p className="text-sm text-muted-foreground">{categoryName}</p> : null}

            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className={cn('h-4 w-4', index < 4 ? 'fill-current' : 'fill-transparent')} />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                ({reviewsQuery.data?.length ?? 0} yorum)
              </span>
            </div>
          </div>

          <div className="space-y-1">
            {salePrice != null ? (
              <>
                <div className="text-3xl font-bold">{formatCurrency(salePrice)}</div>
                {listPrice ? (
                  <div className="text-sm text-muted-foreground line-through">{formatCurrency(listPrice)}</div>
                ) : null}
              </>
            ) : (
              <div className="text-lg text-muted-foreground">Fiyat bilgisi yok</div>
            )}
          </div>

          <p className="leading-relaxed text-muted-foreground">
            {product.shortDescription ?? product.description}
          </p>

          {activeVariants.length > 0 ? (
            <div className="space-y-3">
              {optionGroups.length > 0 ? (
                <VariantOptionPicker
                  variants={activeVariants}
                  optionGroups={optionGroups}
                  selection={optionSelection}
                  onSelect={handleOptionSelect}
                />
              ) : (
                <div className="space-y-2">
                  <label className="text-sm font-bold">Seçenek</label>
                  <div className="flex flex-wrap gap-2">
                    {activeVariants.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setOptionSelection({ Seçenek: variant.sku })}
                        disabled={variant.stock <= 0}
                        className={cn(
                          'rounded-md border px-4 py-2 text-sm font-semibold transition-colors',
                          selectedVariant?.id === variant.id
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border hover:border-primary/50',
                          variant.stock <= 0 && 'cursor-not-allowed opacity-50',
                        )}
                      >
                        {formatVariantLabel(variant)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {selectedVariant ? (
                <p className="text-xs font-medium text-muted-foreground">
                  SKU: {selectedVariant.sku}
                  {selectedVariant.stock > 0 ? ` · ${selectedVariant.stock} adet stokta` : ' · Tükendi'}
                </p>
              ) : (
                <p className="text-sm font-medium text-destructive">Bu kombinasyon mevcut değil</p>
              )}
            </div>
          ) : null}

          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-full border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setCartQuantity(Math.max(1, cartQuantity - 1))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-10 text-center text-sm font-semibold">{cartQuantity}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setCartQuantity(cartQuantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <Button
              type="button"
              size="lg"
              className="flex-1 rounded-full"
              disabled={!selectedVariant || !inStock}
              onClick={() =>
                selectedVariant && addToCart(selectedVariant.id, cartQuantity)
              }
            >
              {inStock ? 'Sepete Ekle' : 'Tükendi'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 rounded-full"
              onClick={() => toggleFavorite(product.id)}
            >
              <Heart className={cn('h-5 w-5', isFavorite(product.id) && 'fill-destructive text-destructive')} />
            </Button>
          </div>

          <div className="grid gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4 sm:grid-cols-2">
            <TrustBadge icon={<Truck className="h-4 w-4" />} text="1-3 gün içinde kargo" />
            <TrustBadge icon={<ShieldCheck className="h-4 w-4" />} text="Güvenli ödeme" />
          </div>
        </div>
      </div>

      <Separator className="my-12" />

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-4 text-xl font-bold">Ürün Açıklaması</h2>
            <p className="leading-relaxed text-muted-foreground">{product.description}</p>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Müşteri Yorumları</h2>
            {reviewsQuery.data?.length ? (
              <div className="space-y-4">
                {reviewsQuery.data.map((review) => (
                  <div key={review.id} className="rounded-2xl border border-border/70 p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex text-amber-500">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            className={cn('h-3.5 w-3.5', index < review.rating ? 'fill-current' : 'fill-transparent')}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="font-medium">{review.title ?? 'Yorum'}</div>
                    <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Henüz yorum yapılmamış. İlk yorumu siz yazın!</p>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
          <h3 className="mb-4 font-semibold">Yorum Yaz</h3>
          {!user ? (
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Yorum yapmak için giriş yapmalısınız.</p>
              <Button asChild variant="outline" className="w-full">
                <Link to={routes.auth.login}>Giriş Yap</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Puan (1-5)</label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={reviewRating}
                  onChange={(event) => setReviewRating(Number(event.target.value))}
                />
              </div>
              <Input
                value={reviewTitle}
                onChange={(event) => setReviewTitle(event.target.value)}
                placeholder="Başlık"
              />
              <Textarea
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
                placeholder="Yorumunuz..."
                rows={4}
              />
              <Button
                type="button"
                className="w-full"
                onClick={() =>
                  reviewMutation.mutate({
                    productId: id,
                    rating: reviewRating,
                    title: reviewTitle,
                    comment: reviewComment,
                  })
                }
              >
                Gönder
              </Button>
            </div>
          )}
        </aside>
      </div>
    </StoreContainer>
  )
}

function TrustBadge({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="text-primary">{icon}</span>
      {text}
    </div>
  )
}
