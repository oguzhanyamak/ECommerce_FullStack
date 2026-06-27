import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminLayout } from '@/app/layouts/AdminLayout'
import { AuthLayout } from '@/app/layouts/AuthLayout'
import { CustomerLayout } from '@/app/layouts/CustomerLayout'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { routes } from '@/constants/routes'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { ProductsBrowsePage } from '@/features/products/pages/ProductsBrowsePage'
import { ProductDetailPage } from '@/features/products/pages/ProductDetailPage'
import { ProductsPage } from '@/features/products/pages/ProductsPage'
import { CartPage } from '@/features/cart/pages/CartPage'
import { CheckoutPage } from '@/features/checkout/pages/CheckoutPage'
import { FavoritesPage } from '@/features/favorites/pages/FavoritesPage'
import { OrdersPage } from '@/features/orders/pages/OrdersPage'
import { AdminOrdersPage } from '@/features/orders/pages/AdminOrdersPage'
import { AdminUsersPage } from '@/features/admin/pages/AdminUsersPage'
import { AddressesPage } from '@/features/profile/pages/AddressesPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { NotFoundPage } from '@/features/shared/pages/NotFoundPage'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductsBrowsePage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      {
        element: <ProtectedRoute roles={['Customer', 'Admin']} />,
        children: [
          { path: 'cart', element: <CartPage /> },
          { path: 'favorites', element: <FavoritesPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'profile', element: <AddressesPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute roles={['Admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'products', element: <ProductsPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
        ],
      },
    ],
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: '*', element: <Navigate to={routes.auth.login} replace /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
