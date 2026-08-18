import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_INSTRUCTORS, type Instructor } from "@/lib/mock/instructors"

interface InstructorsState {
  instructors: Instructor[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  update: (id: string, patch: Partial<Omit<Instructor, "id">>) => void
  remove: (id: string) => void
}

export const useInstructorsStore = create<InstructorsState>()(
  persist(
    (set) => ({
      instructors: MOCK_INSTRUCTORS,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      update: (id, patch) =>
        set((state) => ({
          instructors: state.instructors.map((instructor) =>
            instructor.id === id ? { ...instructor, ...patch } : instructor
          ),
        })),
      remove: (id) =>
        set((state) => ({
          instructors: state.instructors.filter(
            (instructor) => instructor.id !== id
          ),
        })),
    }),
    {
      name: "cms-instructors-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ instructors: state.instructors }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
