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
import { Textarea } from '@/components/ui/textarea'
import { slugify } from '@/lib/slugify'
import { productSchema, type ProductSchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { BrandDto, CategoryDto, ProductDto } from '@/types/api'
import { ProductStatus } from '@/types/api'

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: ProductDto | null
  brands: BrandDto[]
  categories: CategoryDto[]
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  brands,
  categories,
}: ProductFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(product)

  const form = useForm<ProductSchema>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      shortDescription: '',
      brandId: '',
      categoryId: '',
      status: ProductStatus.Draft,
    },
  })

  useEffect(() => {
    if (!open) return
    if (product) {
      form.reset({
        name: product.name,
        slug: product.slug,
        description: product.description,
        shortDescription: product.shortDescription ?? '',
        brandId: product.brandId,
        categoryId: product.categoryId,
        status: product.status,
      })
    } else {
      form.reset({
        name: '',
        slug: '',
        description: '',
        shortDescription: '',
        brandId: brands[0]?.id ?? '',
        categoryId: categories[0]?.id ?? '',
        status: ProductStatus.Draft,
      })
    }
  }, [open, product, brands, categories, form])

  const mutation = useMutation({
    mutationFn: async (values: ProductSchema) => {
      const payload = {
        ...values,
        shortDescription: values.shortDescription || null,
      }
      if (isEdit && product) {
        await ecommerceApi.products.update(product.id, payload)
        return product.id
      }
      const result = await ecommerceApi.products.create(payload)
      return result.id
    },
    onSuccess: async () => {
      toast.success(isEdit ? 'Ürün güncellendi' : 'Ürün eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      onOpenChange(false)
    },
    onError: () => toast.error('İşlem başarısız'),
  })

  const name = form.watch('name')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</DialogTitle>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <FormField label="Ürün Adı" error={form.formState.errors.name?.message}>
            <Input
              {...form.register('name')}
              onBlur={() => {
                if (!isEdit && !form.getValues('slug')) {
                  form.setValue('slug', slugify(name))
                }
              }}
            />
          </FormField>

          <FormField label="Slug" error={form.formState.errors.slug?.message}>
            <Input {...form.register('slug')} />
          </FormField>

          <FormField label="Kısa Açıklama" error={form.formState.errors.shortDescription?.message}>
            <Input {...form.register('shortDescription')} />
          </FormField>

          <FormField label="Açıklama" error={form.formState.errors.description?.message}>
            <Textarea rows={4} {...form.register('description')} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Marka" error={form.formState.errors.brandId?.message}>
              <select className={selectClassName} {...form.register('brandId')}>
                <option value="">Seçin</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Kategori" error={form.formState.errors.categoryId?.message}>
              <select className={selectClassName} {...form.register('categoryId')}>
                <option value="">Seçin</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Durum" error={form.formState.errors.status?.message}>
            <select className={selectClassName} {...form.register('status', { valueAsNumber: true })}>
              <option value={ProductStatus.Draft}>Taslak</option>
              <option value={ProductStatus.Published}>Yayında</option>
              <option value={ProductStatus.Archived}>Arşiv</option>
            </select>
          </FormField>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Vazgeç
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Kaydediliyor...' : isEdit ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
