import { Package, ShoppingBag, Star, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { PageShell } from '@/components/common/PageShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { routes } from '@/constants/routes'
import { formatCurrency } from '@/lib/formatters'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { OrderStatus, ProductStatus } from '@/types/api'

export function DashboardPage() {
  const productsQuery = useQuery({ queryKey: ['admin-products'], queryFn: ecommerceApi.products.list })
  const ordersQuery = useQuery({ queryKey: ['admin-orders'], queryFn: () => ecommerceApi.orders.list() })
  const reviewsQuery = useQuery({
    queryKey: ['admin-reviews-pending'],
    queryFn: () => ecommerceApi.reviews.list(undefined, false),
  })
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: ecommerceApi.categories.list })

  const products = productsQuery.data ?? []
  const orders = ordersQuery.data ?? []
  const pendingReviews = reviewsQuery.data?.filter((r) => !r.isApproved).length ?? 0
  const publishedProducts = products.filter((p) => p.status === ProductStatus.Published).length
  const totalRevenue = orders
    .filter((o) => o.status !== OrderStatus.Cancelled && o.status !== OrderStatus.Returned)
    .reduce((sum, o) => sum + o.totalAmount, 0)
  const pendingOrders = orders.filter((o) => o.status === OrderStatus.Pending).length

  const stats = [
    { label: 'Toplam Ürün', value: products.length.toString(), icon: Package, hint: `${publishedProducts} yayında` },
    { label: 'Toplam Sipariş', value: orders.length.toString(), icon: ShoppingBag, hint: `${pendingOrders} bekleyen` },
    { label: 'Toplam Gelir', value: formatCurrency(totalRevenue), icon: TrendingUp, hint: 'İptal hariç' },
    { label: 'Bekleyen Yorum', value: pendingReviews.toString(), icon: Star, hint: 'Onay bekliyor' },
  ]

  return (
    <PageShell title="Yönetim Paneli" description="Mağaza performansına genel bakış">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.hint}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Hızlı İşlemler</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to={`${routes.admin}/products`}>Ürün Ekle</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`${routes.admin}/orders`}>Siparişleri Gör</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`${routes.admin}/settings`}>Kupon & Yorumlar</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Katalog Özeti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Kategori sayısı</span>
              <span className="font-medium">{categoriesQuery.data?.length ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Yayınlanan ürün</span>
              <span className="font-medium">{publishedProducts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bekleyen sipariş</span>
              <span className="font-medium">{pendingOrders}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
