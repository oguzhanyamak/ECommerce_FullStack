import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { FormField, selectClassName } from '@/components/forms/FormField'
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
import { formatCurrency, orderStatusLabel } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { OrderStatus } from '@/types/api'

const statusStyles: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  [OrderStatus.Preparing]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  [OrderStatus.Shipped]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  [OrderStatus.Delivered]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  [OrderStatus.Cancelled]: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  [OrderStatus.Returned]: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
}

export function AdminOrdersPage() {
  const queryClient = useQueryClient()
  const ordersQuery = useQuery({ queryKey: ['admin-orders'], queryFn: () => ecommerceApi.orders.list() })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ecommerceApi.orders.updateStatus(id, status),
    onSuccess: async () => {
      toast.success('Sipariş durumu güncellendi')
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
    onError: () => toast.error('Durum güncellenemedi'),
  })

  const cancelMutation = useMutation({
    mutationFn: ecommerceApi.orders.cancel,
    onSuccess: async () => {
      toast.success('Sipariş iptal edildi')
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  const orders = ordersQuery.data ?? []

  return (
    <PageShell title="Sipariş Yönetimi" description="Tüm siparişleri görüntüleyin ve durumlarını güncelleyin.">
      <Card>
        <CardContent className="p-6">
          {orders.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">Henüz sipariş yok.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sipariş No</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Toplam</TableHead>
                  <TableHead>Durum Güncelle</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                    <TableCell>
                      <Badge className={cn('border-0', statusStyles[order.status])}>
                        {orderStatusLabel(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{order.items.length} kalem</TableCell>
                    <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                    <TableCell>
                      <select
                        className={selectClassName}
                        value={order.status}
                        onChange={(e) =>
                          statusMutation.mutate({ id: order.id, status: Number(e.target.value) as OrderStatus })
                        }
                        disabled={statusMutation.isPending}
                      >
                        <option value={OrderStatus.Pending}>Bekliyor</option>
                        <option value={OrderStatus.Preparing}>Hazırlanıyor</option>
                        <option value={OrderStatus.Shipped}>Kargoda</option>
                        <option value={OrderStatus.Delivered}>Teslim edildi</option>
                        <option value={OrderStatus.Cancelled}>İptal</option>
                        <option value={OrderStatus.Returned}>İade</option>
                      </select>
                    </TableCell>
                    <TableCell className="text-right">
                      {order.status === OrderStatus.Pending || order.status === OrderStatus.Preparing ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => cancelMutation.mutate(order.id)}
                          disabled={cancelMutation.isPending}
                        >
                          İptal
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </PageShell>
  )
}
