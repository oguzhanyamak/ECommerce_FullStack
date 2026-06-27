import { Check, Plus, Trash2 } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/dialogs/ConfirmDeleteDialog'
import { PageShell } from '@/components/common/PageShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CouponFormDialog } from '@/features/settings/components/CouponFormDialog'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { formatDate } from '@/lib/formatters'
import type { CouponDto, ReviewDto } from '@/types/api'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const [couponDialogOpen, setCouponDialogOpen] = useState(false)
  const [deleteCoupon, setDeleteCoupon] = useState<CouponDto | null>(null)

  const couponsQuery = useQuery({ queryKey: ['admin-coupons'], queryFn: ecommerceApi.coupons.list })
  const reviewsQuery = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => ecommerceApi.reviews.list(undefined, false),
  })
  const rolesQuery = useQuery({ queryKey: ['admin-roles'], queryFn: ecommerceApi.roles.all })

  const approveMutation = useMutation({
    mutationFn: ecommerceApi.reviews.approve,
    onSuccess: async () => {
      toast.success('Yorum onaylandı')
      await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-reviews-pending'] })
    },
  })

  const deleteReviewMutation = useMutation({
    mutationFn: ecommerceApi.reviews.remove,
    onSuccess: async () => {
      toast.success('Yorum silindi')
      await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
    },
  })

  const deleteCouponMutation = useMutation({
    mutationFn: ecommerceApi.coupons.remove,
    onSuccess: async () => {
      toast.success('Kupon silindi')
      await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      setDeleteCoupon(null)
    },
  })

  return (
    <PageShell title="Operasyonlar" description="Kupon, yorum ve rol yönetimi">
      <Tabs defaultValue="coupons" className="space-y-4">
        <TabsList>
          <TabsTrigger value="coupons">Kuponlar</TabsTrigger>
          <TabsTrigger value="reviews">Yorumlar</TabsTrigger>
          <TabsTrigger value="roles">Roller</TabsTrigger>
        </TabsList>

        <TabsContent value="coupons">
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex justify-end">
                <Button onClick={() => setCouponDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Kupon Ekle
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kod</TableHead>
                    <TableHead>İndirim</TableHead>
                    <TableHead>Kullanım</TableHead>
                    <TableHead>Aktif</TableHead>
                    <TableHead>Geçerlilik</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {couponsQuery.data?.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-medium">{coupon.code}</TableCell>
                      <TableCell>
                        {coupon.discountAmount != null
                          ? `${coupon.discountAmount} TL`
                          : `%${coupon.discountPercent ?? 0}`}
                      </TableCell>
                      <TableCell>{coupon.usedCount}/{coupon.maxUsage ?? '∞'}</TableCell>
                      <TableCell>{coupon.isActive ? 'Evet' : 'Hayır'}</TableCell>
                      <TableCell>{formatDate(coupon.validTo)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => setDeleteCoupon(coupon)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ürün</TableHead>
                    <TableHead>Puan</TableHead>
                    <TableHead>Başlık</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviewsQuery.data?.map((review) => (
                    <ReviewRow
                      key={review.id}
                      review={review}
                      onApprove={() => approveMutation.mutate(review.id)}
                      onDelete={() => deleteReviewMutation.mutate(review.id)}
                      isApproving={approveMutation.isPending}
                    />
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <Card>
            <CardContent className="p-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rol</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rolesQuery.data?.roles.map((role) => (
                    <TableRow key={role}>
                      <TableCell>{role}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CouponFormDialog open={couponDialogOpen} onOpenChange={setCouponDialogOpen} />

      <ConfirmDeleteDialog
        open={Boolean(deleteCoupon)}
        onOpenChange={(open) => !open && setDeleteCoupon(null)}
        title="Kuponu Sil"
        description={`"${deleteCoupon?.code}" kuponunu silmek istediğinize emin misiniz?`}
        isPending={deleteCouponMutation.isPending}
        onConfirm={() => deleteCoupon && deleteCouponMutation.mutate(deleteCoupon.id)}
      />
    </PageShell>
  )
}

function ReviewRow({
  review,
  onApprove,
  onDelete,
  isApproving,
}: {
  review: ReviewDto
  onApprove: () => void
  onDelete: () => void
  isApproving: boolean
}) {
  return (
    <TableRow>
      <TableCell>{review.productId?.slice(0, 8) ?? '-'}</TableCell>
      <TableCell>{review.rating}/5</TableCell>
      <TableCell>{review.title ?? '-'}</TableCell>
      <TableCell>
        {review.isApproved ? (
          <Badge variant="secondary">Onaylı</Badge>
        ) : (
          <Badge>Bekliyor</Badge>
        )}
      </TableCell>
      <TableCell className="text-right">
        {!review.isApproved ? (
          <Button variant="ghost" size="sm" onClick={onApprove} disabled={isApproving}>
            <Check className="mr-1 h-4 w-4" />
            Onayla
          </Button>
        ) : null}
        <Button variant="ghost" size="icon" className="text-destructive" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  )
}
