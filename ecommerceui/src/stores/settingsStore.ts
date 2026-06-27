import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { storageKeys } from '@/constants/storageKeys'

interface SettingsStoreState {
  compactMode: boolean
  currency: string
  locale: string
  setCompactMode: (compactMode: boolean) => void
  setCurrency: (currency: string) => void
  setLocale: (locale: string) => void
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      compactMode: false,
      currency: 'TRY',
      locale: 'tr-TR',
      setCompactMode: (compactMode) => set({ compactMode }),
      setCurrency: (currency) => set({ currency }),
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: storageKeys.settings,
    },
  ),
)
