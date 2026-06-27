import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { Children, useState, type ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  PRICE_RANGE_OPTIONS,
  type GenderFilter,
  type ProductFilterState,
} from '@/lib/productFilters'
import type { BrandDto, CategoryDto } from '@/types/api'

const GENDER_OPTIONS: GenderFilter[] = ['Kadın', 'Erkek', 'Unisex']

interface ProductFilterSidebarProps {
  filters: ProductFilterState
  activeFilterCount: number
  leafCategories: CategoryDto[]
  activeBrands: BrandDto[]
  availableSizes: string[]
  availableColors: string[]
  onToggleCategory: (categoryId: string) => void
  onToggleBrand: (brandId: string) => void
  onToggleGender: (gender: GenderFilter) => void
  onToggleSize: (size: string) => void
  onToggleColor: (color: string) => void
  onTogglePriceRange: (rangeId: string) => void
  onToggleInStock: (value: boolean) => void
  onToggleOnSale: (value: boolean) => void
  onClear: () => void
}

export function ProductFilterSidebar({
  filters,
  activeFilterCount,
  leafCategories,
  activeBrands,
  availableSizes,
  availableColors,
  onToggleCategory,
  onToggleBrand,
  onToggleGender,
  onToggleSize,
  onToggleColor,
  onTogglePriceRange,
  onToggleInStock,
  onToggleOnSale,
  onClear,
}: ProductFilterSidebarProps) {
  return (
    <div className="store-card p-5">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-foreground">
          <SlidersHorizontal className="h-4 w-4" />
          Filtreler
          {activeFilterCount > 0 ? <Badge variant="secondary">{activeFilterCount}</Badge> : null}
        </div>
        {activeFilterCount > 0 ? (
          <Button variant="ghost" size="sm" className="h-auto px-2 text-xs font-semibold" onClick={onClear}>
            Temizle
          </Button>
        ) : null}
      </div>

      <div className="space-y-6">
        <FilterSection title="Cinsiyet" defaultOpen>
          {GENDER_OPTIONS.map((gender) => (
            <FilterCheckbox
              key={gender}
              id={`gender-${gender}`}
              label={gender}
              checked={filters.genders.includes(gender)}
              onChange={() => onToggleGender(gender)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Kategori" defaultOpen>
          {leafCategories.map((category) => (
            <FilterCheckbox
              key={category.id}
              id={`category-${category.id}`}
              label={category.name}
              checked={filters.categoryIds.includes(category.id)}
              onChange={() => onToggleCategory(category.id)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Marka" defaultOpen limit={8}>
          {activeBrands.map((brand) => (
            <FilterCheckbox
              key={brand.id}
              id={`brand-${brand.id}`}
              label={brand.name}
              checked={filters.brandIds.includes(brand.id)}
              onChange={() => onToggleBrand(brand.id)}
            />
          ))}
        </FilterSection>

        {availableSizes.length > 0 ? (
          <FilterSection title="Beden">
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => (
                <FilterChip
                  key={size}
                  label={size}
                  checked={filters.sizes.includes(size)}
                  onChange={() => onToggleSize(size)}
                />
              ))}
            </div>
          </FilterSection>
        ) : null}

        {availableColors.length > 0 ? (
          <FilterSection title="Renk">
            {availableColors.map((color) => (
              <FilterCheckbox
                key={color}
                id={`color-${color}`}
                label={color}
                checked={filters.colors.includes(color)}
                onChange={() => onToggleColor(color)}
              />
            ))}
          </FilterSection>
        ) : null}

        <FilterSection title="Fiyat" defaultOpen>
          {PRICE_RANGE_OPTIONS.map((range) => (
            <FilterCheckbox
              key={range.id}
              id={`price-${range.id}`}
              label={range.label}
              checked={filters.priceRangeIds.includes(range.id)}
              onChange={() => onTogglePriceRange(range.id)}
            />
          ))}
        </FilterSection>

        <FilterSection title="Diğer">
          <FilterCheckbox
            id="filter-in-stock"
            label="Stokta olanlar"
            checked={filters.inStockOnly}
            onChange={() => onToggleInStock(!filters.inStockOnly)}
          />
          <FilterCheckbox
            id="filter-on-sale"
            label="İndirimli ürünler"
            checked={filters.onSaleOnly}
            onChange={() => onToggleOnSale(!filters.onSaleOnly)}
          />
        </FilterSection>
      </div>
    </div>
  )
}

function FilterSection({
  title,
  children,
  defaultOpen = false,
  limit,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  limit?: number
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [expanded, setExpanded] = useState(false)

  const childArray = Children.toArray(children)
  const visibleChildren =
    limit && !expanded && open ? childArray.slice(0, limit) : childArray
  const hiddenCount = limit ? Math.max(childArray.length - limit, 0) : 0

  return (
    <div className="border-b border-border pb-5 last:border-b-0 last:pb-0">
      <button
        type="button"
        className="flex w-full items-center justify-between text-left"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="text-xs font-bold uppercase tracking-wide text-foreground">{title}</span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div className="mt-3 space-y-2">
          {visibleChildren}
          {hiddenCount > 0 && !expanded ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto px-0 text-xs font-semibold text-primary"
              onClick={() => setExpanded(true)}
            >
              +{hiddenCount} daha fazla
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function FilterCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors',
        checked
          ? 'border-primary bg-primary/5 font-semibold text-foreground'
          : 'border-border bg-background font-medium text-foreground hover:bg-accent',
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 rounded-full border-2 border-border accent-primary"
      />
      <span className="leading-none">{label}</span>
    </label>
  )
}

function FilterChip({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        'rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
        checked
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent',
      )}
    >
      {label}
    </button>
  )
}
