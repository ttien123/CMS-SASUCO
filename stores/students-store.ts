import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_STUDENTS, type Student } from "@/lib/mock/students"

interface StudentsState {
  students: Student[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  update: (id: string, patch: Partial<Omit<Student, "id">>) => void
  remove: (id: string) => void
}

export const useStudentsStore = create<StudentsState>()(
  persist(
    (set) => ({
      students: MOCK_STUDENTS,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      update: (id, patch) =>
        set((state) => ({
          students: state.students.map((student) =>
            student.id === id ? { ...student, ...patch } : student
          ),
        })),
      remove: (id) =>
        set((state) => ({
          students: state.students.filter((student) => student.id !== id),
        })),
    }),
    {
      name: "cms-students-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ students: state.students }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
