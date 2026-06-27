import type { ReactNode } from 'react'
import { Heart, LayoutDashboard, LogOut, MapPin, Menu, Package, Search, ShoppingCart, Store, SunMoon, UserRound } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { StoreContainer } from '@/components/layout/StoreContainer'
import { routes } from '@/constants/routes'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { useAuthStore } from '@/stores/authStore'
import { useSidebarStore } from '@/stores/sidebarStore'
import { useThemeStore } from '@/stores/themeStore'

interface NavbarProps {
  variant?: 'admin' | 'customer'
}

export function Navbar({ variant = 'admin' }: NavbarProps) {
  const toggleSidebar = useSidebarStore((state) => state.toggleCollapsed)
  const openMobileSidebar = useSidebarStore((state) => state.setMobileOpen)
  const theme = useThemeStore((state) => state.theme)
  const setTheme = useThemeStore((state) => state.setTheme)
  const user = useAuthStore((state) => state.user)
  const hydrated = useAuthStore((state) => state.hydrated)
  const isAuthenticated = hydrated && Boolean(user)
  const isAdmin = isAuthenticated && (user?.roles.includes('Admin') ?? false)

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: ecommerceApi.carts.getMine,
    enabled: variant === 'customer' && isAuthenticated,
    retry: false,
  })

  const cartItemCount = cartQuery.data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  if (variant === 'customer') {
    return (
      <header className="sticky top-0 z-30 border-b border-border bg-white shadow-sm dark:bg-zinc-900">
        <div className="bg-primary text-primary-foreground">
          <StoreContainer className="flex items-center justify-center gap-4 py-2 text-xs font-semibold tracking-wide md:text-sm">
            <span>1.500 TL+ ücretsiz kargo</span>
            <span className="hidden opacity-60 sm:inline">|</span>
            <span className="hidden sm:inline">14 gün kolay iade</span>
            <span className="hidden opacity-60 md:inline">|</span>
            <span className="hidden md:inline">Güvenli ödeme</span>
          </StoreContainer>
        </div>

        <StoreContainer>
          <div className="flex h-[4.25rem] items-center gap-4 lg:h-[4.75rem] lg:gap-6">
            <Link to={routes.home} className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-lg font-extrabold text-primary-foreground shadow-sm">
                M
              </div>
              <div className="leading-none">
                <div className="text-lg font-extrabold tracking-tight text-foreground">Mağaza</div>
                <div className="hidden text-[11px] font-medium text-muted-foreground sm:block">Online alışveriş</div>
              </div>
            </Link>

            <div className="hidden min-w-0 flex-1 lg:flex">
              <div className="store-search max-w-2xl">
                <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
                <Input
                  aria-label="Ürün ara"
                  placeholder="Ürün, marka veya kategori ara..."
                  className="h-auto border-0 bg-transparent px-0 py-0 text-sm font-medium shadow-none placeholder:font-normal focus-visible:ring-0"
                />
                <Button size="sm" className="hidden shrink-0 rounded-md px-4 font-semibold sm:inline-flex">
                  Ara
                </Button>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              {isAdmin ? (
                <Button variant="outline" size="sm" asChild className="hidden rounded-md border-2 font-semibold sm:inline-flex">
                  <Link to={routes.admin}>
                    <LayoutDashboard className="mr-1.5 h-4 w-4" />
                    Yönetim
                  </Link>
                </Button>
              ) : null}

              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menü">
                <Menu className="h-5 w-5" />
              </Button>

              <CustomerUserMenu
                isAuthenticated={isAuthenticated}
                isAdmin={isAdmin}
                userEmail={user?.email}
              />

              <NavAction
                to={routes.customer.cart}
                icon={<ShoppingCart className="h-6 w-6" />}
                label="Sepetim"
                badge={cartItemCount > 0 ? (cartItemCount > 99 ? '99+' : cartItemCount) : undefined}
              />

              <Button
                variant="ghost"
                size="icon"
                className="hidden text-muted-foreground sm:inline-flex"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label="Tema değiştir"
              >
                <SunMoon className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </StoreContainer>

        <div className="border-t border-border bg-white dark:bg-zinc-900">
          <StoreContainer className="flex items-center gap-1 overflow-x-auto py-2.5">
            <CategoryChip to={routes.products} label="Tüm Ürünler" active />
            <CategoryChip to={routes.products} label="Yeni Gelenler" />
            <CategoryChip to={routes.products} label="Kadın" />
            <CategoryChip to={routes.products} label="Erkek" />
            <CategoryChip to={routes.products} label="Elektronik" />
            <CategoryChip to={routes.products} label="Aksesuar" />
            <CategoryChip to={routes.products} label="İndirim" highlight />
          </StoreContainer>
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-white shadow-sm dark:bg-zinc-900">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        {variant === 'admin' ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => openMobileSidebar(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <div className="h-9 w-9 rounded-md border border-border bg-muted" />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <LayoutDashboard className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">Yönetim Paneli</p>
              <p className="truncate text-xs text-muted-foreground">Mağaza admin</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" asChild className="hidden border-2 font-semibold sm:inline-flex">
            <Link to={routes.home}>
              <Store className="mr-1.5 h-4 w-4" />
              Mağazaya Git
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Tema değiştir"
          >
            <SunMoon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}

function NavAction({
  to,
  icon,
  label,
  badge,
}: {
  to: string
  icon: ReactNode
  label: string
  badge?: string | number
}) {
  return (
    <Link
      to={to}
      className="relative flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <span className="relative">
        {icon}
        {badge !== undefined ? (
          <Badge className="absolute -right-2.5 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold">
            {badge}
          </Badge>
        ) : null}
      </span>
      <span className="hidden text-[11px] font-semibold sm:block">{label}</span>
    </Link>
  )
}

function CategoryChip({
  to,
  label,
  highlight = false,
  active = false,
}: {
  to: string
  label: string
  highlight?: boolean
  active?: boolean
}) {
  return (
    <Link
      to={to}
      className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
        highlight
          ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
          : active
            ? 'bg-primary text-primary-foreground'
            : 'text-foreground hover:bg-accent'
      }`}
    >
      {label}
    </Link>
  )
}

function CustomerUserMenu({
  isAuthenticated,
  isAdmin,
  userEmail,
}: {
  isAuthenticated: boolean
  isAdmin: boolean
  userEmail?: string
}) {
  const navigate = useNavigate()

  if (!isAuthenticated) {
    return (
      <Link
        to={routes.auth.login}
        className="flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label="Giriş yap"
      >
        <UserRound className="h-6 w-6" />
        <span className="hidden text-[11px] font-semibold sm:block">Giriş Yap</span>
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex flex-col items-center gap-0.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Hesabım"
        >
          <UserRound className="h-6 w-6" />
          <span className="hidden max-w-[72px] truncate text-[11px] font-semibold sm:block">Hesabım</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="text-xs font-medium text-muted-foreground">Hesabım</div>
          <div className="truncate font-semibold text-foreground">{userEmail}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isAdmin ? (
          <>
            <DropdownMenuItem asChild>
              <Link to={routes.admin} className="cursor-pointer font-semibold text-primary">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Yönetim Paneli
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem asChild>
          <Link to={routes.customer.favorites} className="cursor-pointer font-medium">
            <Heart className="mr-2 h-4 w-4" />
            Favorilerim
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={routes.customer.orders} className="cursor-pointer font-medium">
            <Package className="mr-2 h-4 w-4" />
            Siparişlerim
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={routes.customer.profile} className="cursor-pointer font-medium">
            <MapPin className="mr-2 h-4 w-4" />
            Adreslerim
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer font-medium text-destructive focus:text-destructive"
          onSelect={() => {
            window.dispatchEvent(new CustomEvent('auth:logout'))
            navigate(routes.home)
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Çıkış Yap
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
