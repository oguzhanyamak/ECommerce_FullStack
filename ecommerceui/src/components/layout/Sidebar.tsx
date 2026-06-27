import type { ReactNode } from 'react'
import { LayoutDashboard, Package, Settings2, ShoppingBag, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useSidebarStore } from '@/stores/sidebarStore'
import { routes } from '@/constants/routes'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'

interface SidebarProps {
  variant?: 'admin' | 'customer'
}

const adminLinks = [
  { label: 'Panel', to: routes.admin, icon: LayoutDashboard },
  { label: 'Katalog', to: `${routes.admin}/products`, icon: Package },
  { label: 'Siparişler', to: `${routes.admin}/orders`, icon: ShoppingBag },
  { label: 'Kullanıcılar', to: `${routes.admin}/users`, icon: Users },
  { label: 'Operasyonlar', to: `${routes.admin}/settings`, icon: Settings2 },
]

export function Sidebar({ variant = 'admin' }: SidebarProps) {
  const collapsed = useSidebarStore((state) => state.collapsed)
  const mobileOpen = useSidebarStore((state) => state.mobileOpen)
  const setMobileOpen = useSidebarStore((state) => state.setMobileOpen)

  if (variant !== 'admin') {
    return null
  }

  return (
    <>
      <aside
        className={cn(
          'hidden border-r border-border/80 bg-sidebar text-sidebar-foreground lg:flex',
          collapsed ? 'w-20' : 'w-72',
        )}
      >
        <div className="flex h-screen w-full flex-col gap-6 p-4">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Package className="h-5 w-5" />
            </div>
            {!collapsed ? (
              <div>
                <p className="font-semibold">Mağaza Admin</p>
                <p className="text-xs text-sidebar-foreground/70">Yönetim paneli</p>
              </div>
            ) : null}
          </div>

          <SidebarNav collapsed={collapsed} onNavigate={() => undefined} />
        </div>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-80 border-r border-border/80 lg:hidden">
          <SheetHeader>
            <SheetTitle>Mağaza Admin</SheetTitle>
            <SheetDescription>Yönetim menüsü</SheetDescription>
          </SheetHeader>
          <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  )
}

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate: () => void
}) {
  return (
    <nav className="flex flex-1 flex-col gap-1">
      {adminLinks.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === routes.admin}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed ? <span>{item.label}</span> : null}
          </NavLink>
        )
      })}
    </nav>
  )
}

export function SidebarInset({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-1 flex-col">{children}</div>
}
