import { X } from 'lucide-react'
import { ProductCard } from '@/components/cards/ProductCard'
import { ProductFilterSidebar } from '@/components/filters/ProductFilterSidebar'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useCatalogData } from '@/hooks/useCatalogData'
import { useCustomerActions } from '@/hooks/useCustomerActions'
import { useProductFilters } from '@/hooks/useProductFilters'
import {
  PRICE_RANGE_OPTIONS,
  type GenderFilter,
} from '@/lib/productFilters'
import { getBrandName, getCategoryName } from '@/lib/productDisplay'

export function ProductsBrowsePage() {
  const { addToCart, toggleFavorite, isFavorite } = useCustomerActions()
  const {
    products,
    variants,
    images,
    brands,
    categories,
    variantTypes,
    variantValues,
    isLoading,
  } = useCatalogData()

  const {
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
  } = useProductFilters({
    products,
    variants,
    brands,
    categories,
    variantTypes,
    variantValues,
  })

  return (
    <StoreContainer className="py-8">
      <div className="mb-8 space-y-1 border-b border-border pb-6">
        <h1 className="store-section-title text-3xl">Tüm Ürünler</h1>
        <p className="store-section-subtitle">
          {isLoading ? 'Yükleniyor...' : `${filteredProducts.length} ürün listeleniyor`}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <ProductFilterSidebar
            filters={filters}
            activeFilterCount={activeFilterCount}
            leafCategories={leafCategories}
            activeBrands={activeBrands}
            availableSizes={availableOptions.sizes}
            availableColors={availableOptions.colors}
            onToggleCategory={(id) => toggleArrayFilter('categoryIds', id)}
            onToggleBrand={(id) => toggleArrayFilter('brandIds', id)}
            onToggleGender={(gender) => toggleArrayFilter('genders', gender)}
            onToggleSize={(size) => toggleArrayFilter('sizes', size)}
            onToggleColor={(color) => toggleArrayFilter('colors', color)}
            onTogglePriceRange={(rangeId) => toggleArrayFilter('priceRangeIds', rangeId)}
            onToggleInStock={(value) => setBooleanFilter('inStockOnly', value)}
            onToggleOnSale={(value) => setBooleanFilter('onSaleOnly', value)}
            onClear={clearFilters}
          />
        </aside>

        <div className="space-y-5">
          <div className="store-search max-w-lg">
            <Input
              placeholder="Ürün, marka veya kategori ara..."
              value={filters.search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-auto border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0"
            />
          </div>

          {activeFilterCount > 0 ? (
            <ActiveFilterTags
              filters={filters}
              brands={brands}
              categories={categories}
              onToggleCategory={(id) => toggleArrayFilter('categoryIds', id)}
              onToggleBrand={(id) => toggleArrayFilter('brandIds', id)}
              onToggleGender={(gender) => toggleArrayFilter('genders', gender)}
              onToggleSize={(size) => toggleArrayFilter('sizes', size)}
              onToggleColor={(color) => toggleArrayFilter('colors', color)}
              onTogglePriceRange={(rangeId) => toggleArrayFilter('priceRangeIds', rangeId)}
              onToggleInStock={() => setBooleanFilter('inStockOnly', false)}
              onToggleOnSale={() => setBooleanFilter('onSaleOnly', false)}
              onClear={clearFilters}
            />
          ) : null}

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <Skeleton key={index} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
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
          ) : (
            <div className="rounded-lg border-2 border-dashed border-border bg-card py-20 text-center">
              <p className="text-lg font-bold text-foreground">Ürün bulunamadı</p>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Filtreleri gevşeterek tekrar deneyebilirsiniz.
              </p>
              {activeFilterCount > 0 ? (
                <Button variant="outline" className="mt-4 border-2 font-semibold" onClick={clearFilters}>
                  Filtreleri Temizle
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </StoreContainer>
  )
}

function ActiveFilterTags({
  filters,
  brands,
  categories,
  onToggleCategory,
  onToggleBrand,
  onToggleGender,
  onToggleSize,
  onToggleColor,
  onTogglePriceRange,
  onToggleInStock,
  onToggleOnSale,
  onClear,
}: {
  filters: ReturnType<typeof useProductFilters>['filters']
  brands: Parameters<typeof getBrandName>[0]
  categories: Parameters<typeof getCategoryName>[0]
  onToggleCategory: (id: string) => void
  onToggleBrand: (id: string) => void
  onToggleGender: (gender: GenderFilter) => void
  onToggleSize: (size: string) => void
  onToggleColor: (color: string) => void
  onTogglePriceRange: (rangeId: string) => void
  onToggleInStock: () => void
  onToggleOnSale: () => void
  onClear: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Seçili:</span>
      {filters.categoryIds.map((id) => (
        <FilterTag key={`cat-${id}`} label={getCategoryName(categories, id) ?? 'Kategori'} onRemove={() => onToggleCategory(id)} />
      ))}
      {filters.brandIds.map((id) => (
        <FilterTag key={`brand-${id}`} label={getBrandName(brands, id) ?? 'Marka'} onRemove={() => onToggleBrand(id)} />
      ))}
      {filters.genders.map((gender) => (
        <FilterTag key={`gender-${gender}`} label={gender} onRemove={() => onToggleGender(gender)} />
      ))}
      {filters.sizes.map((size) => (
        <FilterTag key={`size-${size}`} label={`Beden: ${size}`} onRemove={() => onToggleSize(size)} />
      ))}
      {filters.colors.map((color) => (
        <FilterTag key={`color-${color}`} label={`Renk: ${color}`} onRemove={() => onToggleColor(color)} />
      ))}
      {filters.priceRangeIds.map((rangeId) => (
        <FilterTag
          key={`price-${rangeId}`}
          label={PRICE_RANGE_OPTIONS.find((range) => range.id === rangeId)?.label ?? 'Fiyat'}
          onRemove={() => onTogglePriceRange(rangeId)}
        />
      ))}
      {filters.inStockOnly ? <FilterTag label="Stokta" onRemove={onToggleInStock} /> : null}
      {filters.onSaleOnly ? <FilterTag label="İndirimli" onRemove={onToggleOnSale} /> : null}
      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs font-semibold" onClick={onClear}>
        Tümünü kaldır
      </Button>
    </div>
  )
}

function FilterTag({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Badge variant="secondary" className="gap-1 rounded-md px-2 py-1 font-semibold">
      {label}
      <button type="button" onClick={onRemove} className="rounded-sm hover:bg-background/80" aria-label={`${label} filtresini kaldır`}>
        <X className="h-3 w-3" />
      </button>
    </Badge>
  )
}
