import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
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
import { couponSchema, type CouponSchema } from '@/schemas/catalog'
import { ecommerceApi } from '@/services/api/ecommerceApi'

interface CouponFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CouponFormDialog({ open, onOpenChange }: CouponFormDialogProps) {
  const queryClient = useQueryClient()

  const form = useForm<CouponSchema>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      code: '',
      description: '',
      discountAmount: undefined,
      discountPercent: undefined,
      minPurchase: undefined,
      maxUsage: undefined,
    },
  })

  const mutation = useMutation({
    mutationFn: (values: CouponSchema) =>
      ecommerceApi.coupons.create({
        code: values.code,
        description: values.description || null,
        discountAmount: values.discountAmount ?? null,
        discountPercent: values.discountPercent ?? null,
        minPurchase: values.minPurchase ?? null,
        maxUsage: values.maxUsage ?? null,
        validFrom: null,
        validTo: null,
      }),
    onSuccess: async () => {
      toast.success('Kupon eklendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      form.reset()
      onOpenChange(false)
    },
    onError: () => toast.error('Kupon eklenemedi'),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Yeni Kupon Ekle</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={form.handleSubmit((v) => mutation.mutate(v))}>
          <FormField label="Kupon Kodu" error={form.formState.errors.code?.message}>
            <Input {...form.register('code')} placeholder="YAZ2026" />
          </FormField>
          <FormField label="Açıklama" error={form.formState.errors.description?.message}>
            <Input {...form.register('description')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="İndirim Tutarı (TL)" error={form.formState.errors.discountAmount?.message}>
              <Input type="number" step="0.01" {...form.register('discountAmount')} />
            </FormField>
            <FormField label="İndirim (%)" error={form.formState.errors.discountPercent?.message}>
              <Input type="number" min={0} max={100} {...form.register('discountPercent')} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Min. Sepet" error={form.formState.errors.minPurchase?.message}>
              <Input type="number" step="0.01" {...form.register('minPurchase')} />
            </FormField>
            <FormField label="Max Kullanım" error={form.formState.errors.maxUsage?.message}>
              <Input type="number" min={1} {...form.register('maxUsage')} />
            </FormField>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Kaydediliyor...' : 'Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
