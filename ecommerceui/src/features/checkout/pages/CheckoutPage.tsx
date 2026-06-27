import { CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { Button } from '@/components/ui/button'
import { routes } from '@/constants/routes'

export function CheckoutPage() {
  return (
    <StoreContainer className="py-20 text-center">
      <CreditCard className="mx-auto mb-4 h-12 w-12 text-primary" />
      <h1 className="text-2xl font-bold">Ödeme</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        Ödeme adımı yakında eklenecek. Sepetinizi kontrol edip alışverişe devam edebilirsiniz.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button asChild variant="outline" className="rounded-full">
          <Link to={routes.customer.cart}>Sepete Dön</Link>
        </Button>
        <Button asChild className="rounded-full">
          <Link to={routes.products}>Alışverişe Devam</Link>
        </Button>
      </div>
    </StoreContainer>
  )
}
