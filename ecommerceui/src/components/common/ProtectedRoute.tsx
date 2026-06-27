import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { routes } from '@/constants/routes'
import { useAuthStore } from '@/stores/authStore'
import type { UserRole } from '@/types/auth'

interface ProtectedRouteProps {
  children: ReactNode
  roles?: UserRole[]
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const location = useLocation()
  const { hydrated, user } = useAuthStore()

  if (!hydrated) return null

  if (!user) {
    return <Navigate to={routes.auth.login} replace state={{ from: location }} />
  }

  if (roles && !roles.some((role) => user.roles.includes(role))) {
    return <Navigate to={routes.home} replace />
  }

  return children ?? <Outlet />
}
