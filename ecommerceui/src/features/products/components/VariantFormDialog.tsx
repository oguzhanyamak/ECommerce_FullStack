import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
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
import { variantSchema, type VariantSchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { ProductDto, ProductVariantDto } from '@/types/api'
import { VariantStatus } from '@/types/api'

interface VariantFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  variant?: ProductVariantDto | null
  products: ProductDto[]
}

export function VariantFormDialog({ open, onOpenChange, variant, products }: VariantFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(variant)
  const [selectedValueIds, setSelectedValueIds] = useState<string[]>([])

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

  const form = useForm<VariantSchema>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      productId: '',
      sku: '',
      price: 0,
      discountPrice: undefined,
      stock: 0,
      barcode: '',
      status: VariantStatus.Active,
      variantValueIds: [],
    },
  })

  useEffect(() => {
    if (!open) return
    if (variant) {
      form.reset({
        productId: variant.productId,
        sku: variant.sku,
        price: variant.price,
        discountPrice: variant.discountPrice ?? undefined,
        stock: variant.stock,
        barcode: variant.barcode ?? '',
        status: variant.status,
        variantValueIds: variant.variantValueIds ?? [],
      })
      setSelectedValueIds(variant.variantValueIds ?? [])
    } else {
      form.reset({
        productId: products[0]?.id ?? '',
        sku: '',
        price: 0,
        discountPrice: undefined,
        stock: 0,
        barcode: '',
        status: VariantStatus.Active,
        variantValueIds: [],
      })
      setSelectedValueIds([])
    }
  }, [open, variant, products, form])

  const selectOptionForType = (typeId: string, valueId: string) => {
    setSelectedValueIds((current) => {
      const typeValueIds = new Set(
        variantValues.filter((value) => value.variantTypeId === typeId).map((value) => value.id),
      )
      const withoutType = current.filter((id) => !typeValueIds.has(id))
      return [...withoutType, valueId]
    })
  }

  const mutation = useMutation({
    mutationFn: async (values: VariantSchema) => {
      const discountPrice = values.discountPrice ?? null

      const payload = {
        productId: values.productId,
        sku: values.sku,
        price: values.price,
        stock: values.stock,
        barcode: values.barcode || null,
        discountPrice,
        status: values.status,
        variantValueIds: selectedValueIds,
      }

      if (isEdit && variant) {
        await ecommerceApi.productVariants.update(variant.id, payload)
        return variant.id
      }
      const result = await ecommerceApi.productVariants.create(payload)
      return result.id
    },
    onSuccess: async () => {
      toast.success(isEdit ? 'Varyant güncellendi' : 'Varyant eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-variants'] })
      await queryClient.invalidateQueries({ queryKey: ['productVariants'] })
      onOpenChange(false)
    },
    onError: () => toast.error('İşlem başarısız'),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Varyantı Düzenle' : 'Yeni Varyant Ekle'}</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
          <FormField label="Ürün" error={form.formState.errors.productId?.message}>
            <select className={selectClassName} {...form.register('productId')} disabled={isEdit}>
              <option value="">Seçin</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
          </FormField>

          {optionGroups.map(({ type, values }) => {
            const selectedForType = values.filter((value) => selectedValueIds.includes(value.id))

            return values.length > 0 ? (
              <div
                key={type.id}
                className={cn(
                  'space-y-3 rounded-lg border-2 p-3 transition-colors',
                  selectedForType.length > 0 ? 'border-primary/30 bg-primary/5' : 'border-border bg-background',
                )}
              >
                <VariantOptionGroupHeader title={type.name} selectedCount={selectedForType.length} />
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => (
                    <VariantValueChip
                      key={value.id}
                      label={value.value}
                      selected={selectedValueIds.includes(value.id)}
                      onClick={() => selectOptionForType(type.id, value.id)}
                    />
                  ))}
                </div>
                {selectedForType.length > 0 ? (
                  <p className="text-xs font-medium text-primary">
                    Seçilen: {selectedForType.map((value) => value.value).join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null
          })}

          <FormField label="SKU" error={form.formState.errors.sku?.message}>
            <Input {...form.register('sku')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Fiyat (TL)" error={form.formState.errors.price?.message}>
              <Input type="number" step="0.01" min={0} {...form.register('price')} />
            </FormField>
            <FormField label="İndirimli Fiyat" error={form.formState.errors.discountPrice?.message}>
              <Input type="number" step="0.01" min={0} {...form.register('discountPrice')} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Stok" error={form.formState.errors.stock?.message}>
              <Input type="number" min={0} {...form.register('stock')} />
            </FormField>
            <FormField label="Barkod" error={form.formState.errors.barcode?.message}>
              <Input {...form.register('barcode')} />
            </FormField>
          </div>
          <FormField label="Durum" error={form.formState.errors.status?.message}>
            <select className={selectClassName} {...form.register('status', { valueAsNumber: true })}>
              <option value={VariantStatus.Active}>Aktif</option>
              <option value={VariantStatus.Inactive}>Pasif</option>
              <option value={VariantStatus.Discontinued}>Üretimden kalktı</option>
            </select>
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Kaydediliyor...' : isEdit ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
