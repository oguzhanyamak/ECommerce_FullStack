import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { storageKeys } from '@/constants/storageKeys'

interface SidebarStoreState {
  collapsed: boolean
  mobileOpen: boolean
  setCollapsed: (collapsed: boolean) => void
  toggleCollapsed: () => void
  setMobileOpen: (mobileOpen: boolean) => void
}

export const useSidebarStore = create<SidebarStoreState>()(
  persist(
    (set) => ({
      collapsed: false,
      mobileOpen: false,
      setCollapsed: (collapsed) => set({ collapsed }),
      toggleCollapsed: () => set((state) => ({ collapsed: !state.collapsed })),
      setMobileOpen: (mobileOpen) => set({ mobileOpen }),
    }),
    {
      name: storageKeys.sidebar,
      partialize: (state) => ({ collapsed: state.collapsed }),
    },
  ),
)
