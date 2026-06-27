import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { storageKeys } from '@/constants/storageKeys'

export type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeStoreState {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
}

export const useThemeStore = create<ThemeStoreState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: storageKeys.theme,
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
)
