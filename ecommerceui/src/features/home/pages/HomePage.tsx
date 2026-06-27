import type { ReactNode } from 'react'
import { ArrowRight, ShieldCheck, Sparkles, Tag, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/cards/ProductCard'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { routes } from '@/constants/routes'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useCustomerActions } from '@/hooks/useCustomerActions'
import { getPublishedProducts } from '@/lib/productDisplay'

export function HomePage() {
  const { products, variants, images, brands, categories, isLoading } = useCatalogData()
  const { addToCart, toggleFavorite, isFavorite } = useCustomerActions()

  const publishedProducts = getPublishedProducts(products)
  const featuredProducts = publishedProducts.slice(0, 8)
  const featuredCategories = categories.filter((category) => category.isActive).slice(0, 6)

  return (
    <div className="pb-12">
      <section className="border-b border-border bg-background">
        <StoreContainer className="grid items-center gap-8 py-10 lg:grid-cols-2 lg:py-14">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Yeni sezon koleksiyonu
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
              Binlerce ürün,
              <span className="text-primary"> tek tıkla</span> kapında
            </h1>

            <p className="max-w-lg text-base font-medium leading-relaxed text-muted-foreground lg:text-lg">
              Güvenilir markalar, hızlı teslimat ve kolay iade. Türkiye&apos;nin en sevdiği alışveriş deneyimi.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-md px-8 font-bold">
                <Link to={routes.products}>
                  Alışverişe Başla
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild size="lg" className="rounded-md border-2 px-8 font-bold">
                <Link to={routes.products}>İndirimleri Gör</Link>
              </Button>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <TrustBadge icon={<Truck className="h-5 w-5" />} title="Ücretsiz Kargo" subtitle="1.500 TL üzeri" />
              <TrustBadge icon={<Tag className="h-5 w-5" />} title="Kampanyalar" subtitle="Her hafta yeni" />
              <TrustBadge icon={<ShieldCheck className="h-5 w-5" />} title="Güvenli Alışveriş" subtitle="SSL korumalı" />
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-lg border border-border shadow-lg">
              <img
                src="https://picsum.photos/seed/store-hero/900/600"
                alt="Yeni sezon ürünleri"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-6 rounded-lg border border-border bg-card px-6 py-4 shadow-lg">
              <div className="text-3xl font-extrabold text-primary">%40&apos;a varan</div>
              <div className="text-sm font-semibold text-muted-foreground">Sezon indirimleri</div>
            </div>
          </div>
        </StoreContainer>
      </section>

      {featuredCategories.length > 0 ? (
        <section className="border-b border-border py-10">
          <StoreContainer>
            <div className="mb-6">
              <h2 className="store-section-title">Kategorilere Göz At</h2>
              <p className="store-section-subtitle">İhtiyacına uygun kategoriyi seç</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {featuredCategories.map((category, index) => (
                <Link
                  key={category.id}
                  to={routes.products}
                  className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img
                      src={`https://picsum.photos/seed/cat-${category.slug}-${index}/400/400`}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="border-t border-border px-3 py-2.5 text-center">
                    <span className="text-sm font-bold text-foreground">{category.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </StoreContainer>
        </section>
      ) : null}

      <section className="py-10">
        <StoreContainer>
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-4">
            <div>
              <h2 className="store-section-title">Popüler Ürünler</h2>
              <p className="store-section-subtitle">En çok tercih edilen ürünler</p>
            </div>
            <Button variant="outline" asChild className="hidden gap-1 border-2 font-semibold sm:inline-flex">
              <Link to={routes.products}>
                Tümünü Gör
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variants={variants}
                  images={images}
                  brands={brands}
                  onAddToCart={(variantId) => addToCart(variantId)}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={isFavorite(product.id)}
                />
              ))}
            </div>
          )}

          {!isLoading && featuredProducts.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-border bg-card py-16 text-center">
              <p className="font-semibold text-foreground">Henüz yayınlanmış ürün yok</p>
              <p className="mt-1 text-sm text-muted-foreground">Admin panelden ürün ekleyebilirsiniz.</p>
            </div>
          ) : null}
        </StoreContainer>
      </section>

      <section className="border-t border-border bg-background py-10">
        <StoreContainer>
          <div className="overflow-hidden rounded-lg bg-primary p-8 text-primary-foreground md:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-2">
                <h2 className="text-2xl font-extrabold md:text-3xl">İlk siparişine özel %15 indirim</h2>
                <p className="max-w-md text-sm font-medium text-primary-foreground/90 md:text-base">
                  Hemen üye ol, kampanya kodunu kullan ve alışverişe avantajlı başla.
                </p>
              </div>
              <Button asChild size="lg" variant="secondary" className="rounded-md px-8 font-bold">
                <Link to={routes.auth.register}>Hemen Üye Ol</Link>
              </Button>
            </div>
          </div>
        </StoreContainer>
      </section>
    </div>
  )
}

function TrustBadge({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        {icon}
      </div>
      <div>
        <div className="text-sm font-bold text-foreground">{title}</div>
        <div className="text-xs font-medium text-muted-foreground">{subtitle}</div>
      </div>
    </div>
  )
}
