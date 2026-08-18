import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_COURSES, type Course, type CourseSchedule } from "@/lib/mock/courses"
import { useClassesStore } from "@/stores/classes-store"

export interface CourseCreateInput {
  name: string
  description: string
  instructorId: string
  roomId: string
  capacity: number
  minEnrollment: number
  schedule: CourseSchedule[]
  registrationOpensAt: string
  registrationClosesAt: string
  openingDate: string
  endDate: string
}

interface CoursesState {
  courses: Course[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  create: (input: CourseCreateInput) => void
  update: (
    id: string,
    patch: Partial<Omit<Course, "id" | "classId">> & {
      instructorId?: string
      roomId?: string
    }
  ) => void
  remove: (id: string) => void
}

export const useCoursesStore = create<CoursesState>()(
  persist(
    (set, get) => ({
      courses: MOCK_COURSES,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      create: (input) => {
        const { instructorId, roomId, ...courseFields } = input
        const suffix = Date.now().toString(36)
        const classId = `lh-${suffix}`

        useClassesStore.getState().add({
          id: classId,
          name: `Lớp ${input.name}`,
          instructorId,
          roomId,
          studentIds: [],
        })

        set((state) => ({
          courses: [
            ...state.courses,
            {
              id: `c-${suffix}`,
              classId,
              seatsTakenByOthers: 0,
              ...courseFields,
            },
          ],
        }))
      },
      update: (id, patch) => {
        const { instructorId, roomId, ...courseFields } = patch
        const course = get().courses.find((c) => c.id === id)
        if (course && (instructorId || roomId)) {
          useClassesStore.getState().update(course.classId, {
            ...(instructorId && { instructorId }),
            ...(roomId && { roomId }),
          })
        }
        set((state) => ({
          courses: state.courses.map((c) =>
            c.id === id ? { ...c, ...courseFields } : c
          ),
        }))
      },
      remove: (id) =>
        set((state) => ({
          courses: state.courses.filter((c) => c.id !== id),
        })),
    }),
    {
      name: "cms-courses-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ courses: state.courses }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
