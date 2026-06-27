import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export function CustomerLayout() {
  return (
    <div className="store-page flex min-h-screen flex-col">
      <Navbar variant="customer" />
      <main className="min-h-[calc(100vh-9rem)] flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
