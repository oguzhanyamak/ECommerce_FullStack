import { Heart, ShoppingBag, Star, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/formatters'
import {
  formatPriceRange,
  getBrandName,
  getProductMainImage,
  getProductPriceInfo,
  productImagePlaceholder,
} from '@/lib/productDisplay'
import { routes } from '@/constants/routes'
import type { BrandDto, ProductDto, ProductImageDto, ProductVariantDto } from '@/types/api'

interface ProductCardProps {
  product: ProductDto
  variants: ProductVariantDto[]
  images: ProductImageDto[]
  brands: BrandDto[]
  onAddToCart?: (variantId: string) => void
  onToggleFavorite?: (productId: string) => void
  isFavorite?: boolean
  className?: string
}

export function ProductCard({
  product,
  variants,
  images,
  brands,
  onAddToCart,
  onToggleFavorite,
  isFavorite = false,
  className,
}: ProductCardProps) {
  const mainImage = getProductMainImage(images, product.id)
  const priceInfo = getProductPriceInfo(variants, product.id)
  const brandName = getBrandName(brands, product.brandId)
  const productVariants = variants.filter((variant) => variant.productId === product.id)
  const defaultVariant = productVariants.find((variant) => variant.stock > 0) ?? productVariants[0]
  const imageSrc = mainImage?.url ?? productImagePlaceholder(product.name)

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md',
        className,
      )}
    >
      <Link to={`${routes.products}/${product.id}`} className="relative block aspect-square overflow-hidden bg-secondary">
        <img
          src={imageSrc}
          alt={mainImage?.altText ?? product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {priceInfo?.hasDiscount ? (
          <span className="store-badge-sale absolute left-2 top-2">İndirim</span>
        ) : null}
        {!priceInfo?.inStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <Badge variant="secondary" className="font-semibold">
              Tükendi
            </Badge>
          </div>
        ) : null}
        {onToggleFavorite ? (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="absolute right-2 top-2 h-9 w-9 rounded-md border border-border bg-background shadow-sm"
            onClick={(event) => {
              event.preventDefault()
              onToggleFavorite(product.id)
            }}
            aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
          >
            <Heart className={cn('h-4 w-4', isFavorite && 'fill-destructive text-destructive')} />
          </Button>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        {brandName ? (
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{brandName}</p>
        ) : null}

        <Link
          to={`${routes.products}/${product.id}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-foreground transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="flex items-center gap-1">
          <div className="flex items-center text-amber-500">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} className={cn('h-3.5 w-3.5', index < 4 ? 'fill-current' : 'fill-transparent stroke-current')} />
            ))}
          </div>
          <span className="text-xs font-semibold text-muted-foreground">(4.0)</span>
        </div>

        {priceInfo?.inStock ? (
          <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Truck className="h-3.5 w-3.5" />
            Hızlı kargo
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
          <div className="space-y-0.5">
            {priceInfo ? (
              <>
                <div className="store-price">
                  {formatPriceRange(priceInfo.minPrice, priceInfo.maxPrice, formatCurrency)}
                </div>
                {priceInfo.listPrice && priceInfo.hasDiscount ? (
                  <div className="store-price-old">{formatCurrency(priceInfo.listPrice)}</div>
                ) : null}
              </>
            ) : (
              <div className="text-sm font-medium text-muted-foreground">Fiyat yakında</div>
            )}
          </div>

          {onAddToCart && defaultVariant ? (
            <Button
              type="button"
              size="sm"
              className="shrink-0 gap-1.5 rounded-md font-bold"
              disabled={!priceInfo?.inStock}
              onClick={() => onAddToCart(defaultVariant.id)}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {priceInfo?.inStock ? 'Ekle' : 'Tükendi'}
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
