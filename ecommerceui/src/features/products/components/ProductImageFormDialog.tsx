import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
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
import { Switch } from '@/components/ui/switch'
import { productImageSchema, type ProductImageSchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { ProductDto, ProductImageDto } from '@/types/api'

interface ProductImageFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  image?: ProductImageDto | null
  products: ProductDto[]
}

export function ProductImageFormDialog({
  open,
  onOpenChange,
  image,
  products,
}: ProductImageFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(image)

  const form = useForm<ProductImageSchema>({
    resolver: zodResolver(productImageSchema),
    defaultValues: {
      productId: '',
      url: '',
      altText: '',
      displayOrder: 0,
      isMain: false,
    },
  })

  useEffect(() => {
    if (!open) return
    if (image) {
      form.reset({
        productId: image.productId ?? '',
        url: image.url,
        altText: image.altText ?? '',
        displayOrder: image.displayOrder,
        isMain: image.isMain,
      })
    } else {
      form.reset({
        productId: products[0]?.id ?? '',
        url: '',
        altText: '',
        displayOrder: 0,
        isMain: false,
      })
    }
  }, [open, image, products, form])

  const mutation = useMutation({
    mutationFn: async (values: ProductImageSchema) => {
      const payload = {
        productId: values.productId,
        url: values.url,
        altText: values.altText || null,
        displayOrder: values.displayOrder,
        isMain: values.isMain,
      }
      if (isEdit && image) {
        await ecommerceApi.productImages.update(image.id, payload)
        return image.id
      }
      const result = await ecommerceApi.productImages.create(payload)
      return result.id
    },
    onSuccess: async () => {
      toast.success(isEdit ? 'Görsel güncellendi' : 'Görsel eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-images'] })
      await queryClient.invalidateQueries({ queryKey: ['productImages'] })
      onOpenChange(false)
    },
    onError: () => toast.error('İşlem başarısız'),
  })

  const isMain = form.watch('isMain')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Görseli Düzenle' : 'Yeni Görsel Ekle'}</DialogTitle>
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
          <FormField label="Görsel URL" error={form.formState.errors.url?.message}>
            <Input {...form.register('url')} placeholder="https://..." />
          </FormField>
          <FormField label="Alt Metin" error={form.formState.errors.altText?.message}>
            <Input {...form.register('altText')} />
          </FormField>
          <FormField label="Sıra" error={form.formState.errors.displayOrder?.message}>
            <Input type="number" min={0} {...form.register('displayOrder')} />
          </FormField>
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span className="text-sm font-medium">Ana görsel</span>
            <Switch checked={isMain} onCheckedChange={(checked) => form.setValue('isMain', checked)} />
          </div>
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
