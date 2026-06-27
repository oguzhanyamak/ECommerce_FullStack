import { Outlet } from 'react-router-dom'
import { Sidebar, SidebarInset } from '@/components/layout/Sidebar'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <Sidebar variant="admin" />
        <SidebarInset>
          <Navbar />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </SidebarInset>
      </div>
    </div>
  )
}
