import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { storageKeys } from '@/constants/storageKeys'
import type { AuthTokens, User } from '@/types/auth'

interface AuthStoreState {
  user: User | null
  tokens: AuthTokens | null
  hydrated: boolean
  setHydrated: (hydrated: boolean) => void
  setSession: (payload: { user: User; tokens: AuthTokens }) => void
  updateTokens: (tokens: AuthTokens) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      setSession: ({ user, tokens }) => set({ user, tokens, hydrated: true }),
      updateTokens: (tokens) => set((state) => ({ ...state, tokens, hydrated: true })),
      clearSession: () => set({ user: null, tokens: null, hydrated: true }),
    }),
    {
      name: storageKeys.auth,
      partialize: (state) => ({ user: state.user, tokens: state.tokens }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    },
  ),
)
