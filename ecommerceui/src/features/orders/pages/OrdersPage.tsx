import { Package, Truck } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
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

export function OrdersPage() {
  const queryClient = useQueryClient()
  const ordersQuery = useQuery({ queryKey: ['orders'], queryFn: ecommerceApi.orders.list })

  const cancelMutation = useMutation({
    mutationFn: ecommerceApi.orders.cancel,
    onSuccess: async () => {
      toast.success('Sipariş iptal edildi')
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  const orders = ordersQuery.data ?? []

  return (
    <StoreContainer className="py-8">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Siparişlerim</h1>
        <p className="text-muted-foreground">Geçmiş ve aktif siparişlerinizi takip edin</p>
      </div>

      {ordersQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <Package className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Henüz siparişiniz yok</h2>
          <p className="mt-2 text-muted-foreground">İlk siparişinizi vermek için alışverişe başlayın.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-muted/30 px-5 py-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">#{order.orderNumber}</span>
                    <Badge className={cn('border-0', statusStyles[order.status])}>
                      {orderStatusLabel(order.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{order.items.length} ürün</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary">{formatCurrency(order.totalAmount)}</div>
                </div>
              </div>

              <div className="space-y-3 p-5">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{item.productName}</div>
                      <div className="text-muted-foreground">
                        {item.variantSku} · {item.quantity} adet
                      </div>
                    </div>
                    <div className="font-medium">{formatCurrency(item.totalPrice)}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Truck className="h-4 w-4" />
                  Sipariş durumunu takip edin
                </div>
                {order.status === OrderStatus.Pending || order.status === OrderStatus.Preparing ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancelMutation.mutate(order.id)}
                    disabled={cancelMutation.isPending}
                  >
                    İptal Et
                  </Button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </StoreContainer>
  )
}
