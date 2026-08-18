"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { useAuthStore } from "@/stores/auth-store"

import { CourseCatalog, InstructorCourses } from "@/features/courses"

export function DashboardScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)

  useEffect(() => {
    if (!hasHydrated) return
    if (!user) {
      router.replace("/login")
      return
    }
    if (user.role === "admin") router.replace("/dashboard/giang-vien")
  }, [hasHydrated, user, router])

  if (!user || user.role === "admin") return null

  if (user.role === "student") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-8">
        <h1 className="text-xl font-semibold text-foreground">
          Xin chào, {user.name}
        </h1>
        <CourseCatalog studentId={user.id} />
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-8">
      <h1 className="text-xl font-semibold text-foreground">
        Xin chào, {user.name}
      </h1>
      <InstructorCourses instructorId={user.instructorId ?? ""} />
    </main>
  )
}
