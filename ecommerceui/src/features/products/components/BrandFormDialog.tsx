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
import { Textarea } from '@/components/ui/textarea'
import { slugify } from '@/lib/slugify'
import { brandSchema, type BrandSchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { BrandDto } from '@/types/api'

interface BrandFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  brand?: BrandDto | null
}

export function BrandFormDialog({ open, onOpenChange, brand }: BrandFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = Boolean(brand)

  const form = useForm<BrandSchema>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: '', slug: '', description: '', logo: '' },
  })

  useEffect(() => {
    if (!open) return
    if (brand) {
      form.reset({
        name: brand.name,
        slug: brand.slug,
        description: brand.description ?? '',
        logo: brand.logo ?? '',
      })
    } else {
      form.reset({ name: '', slug: '', description: '', logo: '' })
    }
  }, [open, brand, form])

  const mutation = useMutation({
    mutationFn: async (values: BrandSchema) => {
      const payload = {
        name: values.name,
        slug: values.slug,
        description: values.description || null,
        logo: values.logo || null,
      }
      if (isEdit && brand) {
        await ecommerceApi.brands.update(brand.id, payload)
        return brand.id
      }
      const result = await ecommerceApi.brands.create(payload)
      return result.id
    },
    onSuccess: async () => {
      toast.success(isEdit ? 'Marka güncellendi' : 'Marka eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-brands'] })
      await queryClient.invalidateQueries({ queryKey: ['brands'] })
      onOpenChange(false)
    },
    onError: () => toast.error('İşlem başarısız'),
  })

  const name = form.watch('name')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Markayı Düzenle' : 'Yeni Marka Ekle'}</DialogTitle>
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
          <FormField label="Açıklama" error={form.formState.errors.description?.message}>
            <Textarea rows={3} {...form.register('description')} />
          </FormField>
          <FormField label="Logo URL" error={form.formState.errors.logo?.message}>
            <Input {...form.register('logo')} placeholder="https://..." />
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
