import { storageKeys } from '@/constants/storageKeys'
import type { AuthTokens, User } from '@/types/auth'

export interface PersistedAuthSession {
  user: User | null
  tokens: AuthTokens | null
}

export function readAuthSession(): PersistedAuthSession {
  if (typeof window === 'undefined') {
    return { user: null, tokens: null }
  }

  const raw = window.localStorage.getItem(storageKeys.auth)
  if (!raw) return { user: null, tokens: null }

  try {
    const parsed = JSON.parse(raw) as { state?: PersistedAuthSession }
    return parsed.state ?? { user: null, tokens: null }
  } catch {
    return { user: null, tokens: null }
  }
}

export function persistAuthSession(session: PersistedAuthSession) {
  if (typeof window === 'undefined') return

  window.localStorage.setItem(
    storageKeys.auth,
    JSON.stringify({ state: session }),
  )
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(storageKeys.auth)
}
