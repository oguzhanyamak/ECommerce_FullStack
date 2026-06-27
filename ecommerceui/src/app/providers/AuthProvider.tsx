import { type ReactNode, useEffect } from 'react'
import { toast } from 'sonner'
import { clearAuthSession, readAuthSession } from '@/services/auth/authSession'
import { useAuthStore } from '@/stores/authStore'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)
  const setHydrated = useAuthStore((state) => state.setHydrated)

  useEffect(() => {
    const session = readAuthSession()
    if (session.user && session.tokens) {
      setSession({ user: session.user, tokens: session.tokens })
    } else {
      setHydrated(true)
    }
  }, [setHydrated, setSession])

  useEffect(() => {
    const handleLogout = () => {
      clearSession()
      clearAuthSession()
      toast.info('Oturum sonlandırıldı.')
    }

    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [clearSession])

  return <>{children}</>
}
