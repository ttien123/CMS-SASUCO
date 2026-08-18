import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import {
  canEnroll,
  type Enrollment,
  type EnrollmentCheckResult,
} from "@/lib/course-eligibility"
import { useClassesStore } from "@/stores/classes-store"
import { useCoursesStore } from "@/stores/courses-store"

interface EnrollmentState {
  enrollments: Enrollment[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  enroll: (studentId: string, courseId: string) => EnrollmentCheckResult
}

export const useEnrollmentStore = create<EnrollmentState>()(
  persist(
    (set, get) => ({
      enrollments: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      enroll: (studentId, courseId) => {
        const allCourses = useCoursesStore.getState().courses
        const course = allCourses.find((c) => c.id === courseId)
        if (!course) return { ok: false, message: "Không tìm thấy khoá học" }

        const result = canEnroll({
          course,
          allCourses,
          studentId,
          enrollments: get().enrollments,
        })
        if (!result.ok) return result

        set((state) => ({
          enrollments: [
            ...state.enrollments,
            { studentId, courseId, enrolledAt: new Date().toISOString() },
          ],
        }))

        const classesStore = useClassesStore.getState()
        const cls = classesStore.classes.find((c) => c.id === course.classId)
        if (cls && !cls.studentIds.includes(studentId)) {
          classesStore.update(cls.id, {
            studentIds: [...cls.studentIds, studentId],
          })
        }

        return { ok: true }
      },
    }),
    {
      name: "cms-enrollment-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ enrollments: state.enrollments }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
