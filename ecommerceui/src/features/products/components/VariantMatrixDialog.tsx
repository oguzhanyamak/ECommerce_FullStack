import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FormField, selectClassName } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { VariantOptionGroupHeader, VariantValueChip } from '@/components/products/VariantValueChip'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { ProductDto } from '@/types/api'
import { VariantStatus } from '@/types/api'

interface VariantMatrixDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  products: ProductDto[]
}

function cartesianProduct<T>(groups: T[][]): T[][] {
  return groups.reduce<T[][]>(
    (acc, group) => acc.flatMap((combo) => group.map((item) => [...combo, item])),
    [[]],
  )
}

export function VariantMatrixDialog({ open, onOpenChange, products }: VariantMatrixDialogProps) {
  const queryClient = useQueryClient()
  const [productId, setProductId] = useState('')
  const [skuPrefix, setSkuPrefix] = useState('')
  const [price, setPrice] = useState('899')
  const [discountPrice, setDiscountPrice] = useState('')
  const [stock, setStock] = useState('20')
  const [selectedByType, setSelectedByType] = useState<Record<string, string[]>>({})

  const variantTypesQuery = useQuery({
    queryKey: ['variantTypes'],
    queryFn: ecommerceApi.variantTypes.list,
    enabled: open,
  })
  const variantValuesQuery = useQuery({
    queryKey: ['variantValues'],
    queryFn: () => ecommerceApi.variantValues.list(),
    enabled: open,
  })

  const variantTypes = variantTypesQuery.data ?? []
  const variantValues = variantValuesQuery.data ?? []

  const optionGroups = useMemo(
    () =>
      variantTypes.map((type) => ({
        type,
        values: variantValues.filter((value) => value.variantTypeId === type.id),
      })),
    [variantTypes, variantValues],
  )

  const combinationCount = useMemo(() => {
    const groups = optionGroups
      .map((group) => selectedByType[group.type.id] ?? [])
      .filter((group) => group.length > 0)
    if (groups.length === 0) return 0
    return groups.reduce((total, group) => total * group.length, 1)
  }, [optionGroups, selectedByType])

  const toggleValue = (typeId: string, valueId: string) => {
    setSelectedByType((current) => {
      const existing = current[typeId] ?? []
      const next = existing.includes(valueId)
        ? existing.filter((id) => id !== valueId)
        : [...existing, valueId]
      return { ...current, [typeId]: next }
    })
  }

  const mutation = useMutation({
    mutationFn: async () => {
      if (!productId || !skuPrefix.trim()) {
        throw new Error('Ürün ve SKU öneki gerekli')
      }

      const dimensionGroups = optionGroups
        .map((group) =>
          (selectedByType[group.type.id] ?? [])
            .map((valueId) => variantValues.find((value) => value.id === valueId))
            .filter(Boolean),
        )
        .filter((group) => group.length > 0)

      if (dimensionGroups.length === 0) {
        throw new Error('En az bir varyant boyutu seçin')
      }

      const combinations = cartesianProduct(dimensionGroups)

      for (const combo of combinations) {
        const slugParts = combo.map((value) => value!.value.replace(/\s+/g, '').slice(0, 3).toUpperCase())
        const sku = `${skuPrefix.trim().toUpperCase()}-${slugParts.join('-')}`

        await ecommerceApi.productVariants.create({
          productId,
          sku,
          price: Number(price),
          discountPrice: discountPrice ? Number(discountPrice) : null,
          stock: Number(stock),
          status: VariantStatus.Active,
          variantValueIds: combo.map((value) => value!.id),
        })
      }
    },
    onSuccess: async () => {
      toast.success(`${combinationCount} varyant kombinasyonu oluşturuldu`)
      await queryClient.invalidateQueries({ queryKey: ['admin-variants'] })
      await queryClient.invalidateQueries({ queryKey: ['productVariants'] })
      onOpenChange(false)
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Kombinasyon oluşturulamadı')
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Varyant Kombinasyonları Oluştur</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Renk, beden gibi boyutları seçin; tüm kombinasyonlar otomatik SKU olarak oluşturulur.
          </p>

          <FormField label="Ürün">
            <select
              className={selectClassName}
              value={productId}
              onChange={(event) => setProductId(event.target.value)}
            >
              <option value="">Seçin</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
          </FormField>

          {optionGroups.map(({ type, values }) => {
            const selectedIds = selectedByType[type.id] ?? []
            const selectedLabels = values
              .filter((value) => selectedIds.includes(value.id))
              .map((value) => value.value)

            return values.length > 0 ? (
              <div
                key={type.id}
                className={cn(
                  'space-y-3 rounded-lg border-2 p-3 transition-colors',
                  selectedIds.length > 0 ? 'border-primary/30 bg-primary/5' : 'border-border bg-background',
                )}
              >
                <VariantOptionGroupHeader
                  title={type.name}
                  selectedCount={selectedIds.length}
                  multiSelect
                />
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => (
                    <VariantValueChip
                      key={value.id}
                      label={value.value}
                      selected={selectedIds.includes(value.id)}
                      multiSelect
                      onClick={() => toggleValue(type.id, value.id)}
                    />
                  ))}
                </div>
                {selectedLabels.length > 0 ? (
                  <p className="text-xs font-medium text-primary">
                    Seçilen {type.name.toLowerCase()}: {selectedLabels.join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null
          })}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="SKU Öneki">
              <Input value={skuPrefix} onChange={(event) => setSkuPrefix(event.target.value)} placeholder="NIKE-DFT" />
            </FormField>
            <FormField label="Stok (her kombinasyon)">
              <Input type="number" min={0} value={stock} onChange={(event) => setStock(event.target.value)} />
            </FormField>
            <FormField label="Fiyat (TL)">
              <Input type="number" min={0} step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} />
            </FormField>
            <FormField label="İndirimli Fiyat">
              <Input type="number" min={0} step="0.01" value={discountPrice} onChange={(event) => setDiscountPrice(event.target.value)} />
            </FormField>
          </div>

          <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm font-medium">
            Oluşturulacak kombinasyon: <span className="font-bold text-primary">{combinationCount}</span>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
          <Button
            type="button"
            disabled={mutation.isPending || combinationCount === 0}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Oluşturuluyor...' : 'Kombinasyonları Oluştur'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
