import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** expandido → só ícones → fora da tela (desktop) */
export type SidebarMode = 'expanded' | 'compact' | 'hidden'

const MODE_CYCLE: SidebarMode[] = ['expanded', 'compact', 'hidden']

interface SidebarState {
  mode: SidebarMode
  mobileOpen: boolean
  setMode: (mode: SidebarMode) => void
  /** expanded → compact → hidden → expanded */
  cycleMode: () => void
  setMobileOpen: (open: boolean) => void
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      mode: 'expanded',
      mobileOpen: false,
      setMode: (mode) => set({ mode }),
      cycleMode: () => {
        const cur = get().mode
        const i = MODE_CYCLE.indexOf(cur)
        const next = MODE_CYCLE[(i + 1) % MODE_CYCLE.length]
        set({ mode: next })
      },
      setMobileOpen: (mobileOpen) => set({ mobileOpen }),
    }),
    {
      name: 'venomw-sidebar',
      partialize: (state) => ({ mode: state.mode }),
    },
  ),
)
