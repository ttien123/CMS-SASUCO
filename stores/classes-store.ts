import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_CLASSES, type Class } from "@/lib/mock/classes"

interface ClassesState {
  classes: Class[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  add: (cls: Class) => void
  update: (id: string, patch: Partial<Omit<Class, "id">>) => void
  remove: (id: string) => void
}

export const useClassesStore = create<ClassesState>()(
  persist(
    (set) => ({
      classes: MOCK_CLASSES,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      add: (cls) =>
        set((state) => ({
          classes: [...state.classes, cls],
        })),
      update: (id, patch) =>
        set((state) => ({
          classes: state.classes.map((cls) =>
            cls.id === id ? { ...cls, ...patch } : cls
          ),
        })),
      remove: (id) =>
        set((state) => ({
          classes: state.classes.filter((cls) => cls.id !== id),
        })),
    }),
    {
      name: "cms-classes-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ classes: state.classes }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
