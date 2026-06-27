import type { ReactNode } from 'react'
import { CreditCard, Headphones, Mail, MapPin, Package, RotateCcw, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { routes } from '@/constants/routes'

export function Footer() {
  return (
    <footer className="mt-auto bg-store-footer text-neutral-300">
      <div className="border-b border-white/10 bg-neutral-900">
        <StoreContainer className="grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <TrustItem icon={<Truck className="h-5 w-5" />} title="Hızlı Kargo" text="1-3 iş günü içinde teslimat" />
          <TrustItem icon={<RotateCcw className="h-5 w-5" />} title="Kolay İade" text="14 gün içinde ücretsiz iade" />
          <TrustItem icon={<CreditCard className="h-5 w-5" />} title="Güvenli Ödeme" text="256-bit SSL ile koruma" />
          <TrustItem icon={<Headphones className="h-5 w-5" />} title="7/24 Destek" text="Canlı destek ve yardım merkezi" />
        </StoreContainer>
      </div>

      <StoreContainer className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-extrabold text-primary-foreground">
              M
            </div>
            <span className="text-lg font-extrabold text-white">Mağaza</span>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-neutral-400">
            Trend ürünler, güvenilir markalar ve sorunsuz alışveriş deneyimi. Stilini keşfet, kolayca sipariş ver.
          </p>
          <div className="flex items-start gap-2 text-sm text-neutral-400">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>İstanbul, Türkiye</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-400">
            <Mail className="h-4 w-4 shrink-0" />
            <span>destek@magaza.com</span>
          </div>
        </div>

        <FooterColumn
          title="Alışveriş"
          links={[
            { label: 'Tüm Ürünler', to: routes.products },
            { label: 'Yeni Gelenler', to: routes.products },
            { label: 'İndirimli Ürünler', to: routes.products },
            { label: 'Favorilerim', to: routes.customer.favorites },
          ]}
        />

        <FooterColumn
          title="Hesabım"
          links={[
            { label: 'Siparişlerim', to: routes.customer.orders },
            { label: 'Sepetim', to: routes.customer.cart },
            { label: 'Adreslerim', to: routes.customer.profile },
            { label: 'Giriş Yap', to: routes.auth.login },
          ]}
        />

        <FooterColumn
          title="Yardım"
          links={[
            { label: 'Kargo & Teslimat', to: routes.products },
            { label: 'İade Politikası', to: routes.products },
            { label: 'SSS', to: routes.products },
            { label: 'İletişim', to: routes.products },
          ]}
        />
      </StoreContainer>

      <div className="border-t border-white/10">
        <StoreContainer className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-neutral-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <span>© {new Date().getFullYear()} Mağaza. Tüm hakları saklıdır.</span>
          </div>
          <div className="flex gap-4">
            <Link to={routes.products} className="font-medium hover:text-white">
              Gizlilik
            </Link>
            <Link to={routes.products} className="font-medium hover:text-white">
              Kullanım Koşulları
            </Link>
          </div>
        </StoreContainer>
      </div>
    </footer>
  )
}

function TrustItem({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        {icon}
      </div>
      <div>
        <div className="text-sm font-bold text-white">{title}</div>
        <div className="text-sm text-neutral-400">{text}</div>
      </div>
    </div>
  )
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold uppercase tracking-wide text-white">{title}</h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="text-sm font-medium text-neutral-400 transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
