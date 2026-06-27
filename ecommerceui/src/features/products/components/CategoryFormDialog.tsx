import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { slugify } from '@/lib/slugify'
import { categorySchema, type CategorySchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { CategoryDto } from '@/types/api'

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: CategoryDto | null
}

export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(category)

  const form = useForm<CategorySchema>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '', displayOrder: 0, image: '' },
  })

  useEffect(() => {
    if (!open) return
    if (category) {
      form.reset({
        name: category.name,
        slug: category.slug,
        displayOrder: category.displayOrder,
        image: category.image ?? '',
      })
    } else {
      form.reset({ name: '', slug: '', displayOrder: 0, image: '' })
    }
  }, [open, category, form])

  const mutation = useMutation({
    mutationFn: async (values: CategorySchema) => {
      const payload = {
        name: values.name,
        slug: values.slug,
        displayOrder: values.displayOrder,
        image: values.image || null,
        parentId: category?.parentId ?? null,
      }
      if (isEdit && category) {
        await ecommerceApi.categories.update(category.id, payload)
        return category.id
      }
      const result = await ecommerceApi.categories.create(payload)
      return result.id
    },
    onSuccess: async () => {
      toast.success(isEdit ? 'Kategori güncellendi' : 'Kategori eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      onOpenChange(false)
    },
    onError: () => toast.error('İşlem başarısız'),
  })

  const name = form.watch('name')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Kategoriyi Düzenle' : 'Yeni Kategori Ekle'}</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
          <FormField label="Ad" error={form.formState.errors.name?.message}>
            <Input
              {...form.register('name')}
              onBlur={() => {
                if (!isEdit && !form.getValues('slug')) form.setValue('slug', slugify(name))
              }}
            />
          </FormField>
          <FormField label="Slug" error={form.formState.errors.slug?.message}>
            <Input {...form.register('slug')} />
          </FormField>
          <FormField label="Sıra" error={form.formState.errors.displayOrder?.message}>
            <Input type="number" min={0} {...form.register('displayOrder')} />
          </FormField>
          <FormField label="Görsel URL" error={form.formState.errors.image?.message}>
            <Input {...form.register('image')} placeholder="https://..." />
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
