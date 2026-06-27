import { Link, Outlet } from 'react-router-dom'
import { ShieldCheck, Truck } from 'lucide-react'
import { routes } from '@/constants/routes'

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div>
          <Link to={routes.home} className="text-2xl font-extrabold">
            Mağaza
          </Link>
          <p className="mt-2 font-medium text-primary-foreground/85">Online alışveriş deneyimi</p>
        </div>

        <div className="space-y-6">
          <blockquote className="text-2xl font-bold leading-relaxed">
            &ldquo;Alışveriş hiç bu kadar kolay olmamıştı. Hızlı kargo, kolay iade ve binlerce ürün.&rdquo;
          </blockquote>
          <p className="text-sm font-semibold text-primary-foreground/75">— Mutlu müşterilerimiz</p>
          <div className="flex gap-6 pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Truck className="h-5 w-5" />
              Hızlı kargo
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-5 w-5" />
              Güvenli ödeme
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <Link to={routes.home} className="text-xl font-extrabold text-primary lg:hidden">
              Mağaza
            </Link>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Hesabınıza giriş yapın</h1>
            <p className="text-sm font-medium text-muted-foreground">
              Siparişlerinizi takip edin, favorilerinizi kaydedin ve hızlıca alışveriş yapın.
            </p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
