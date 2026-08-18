"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/pagination-controls"
import type { Course } from "@/lib/mock/courses"
import { useAuthStore } from "@/stores/auth-store"
import { useClassesStore } from "@/stores/classes-store"
import { useCoursesStore } from "@/stores/courses-store"
import { useEnrollmentStore } from "@/stores/enrollment-store"
import { useInstructorsStore } from "@/stores/instructors-store"
import { useRoomsStore } from "@/stores/rooms-store"

import { CourseFormDialog } from "./components/course-form-dialog"
import { CourseTable } from "./components/course-table"

const PAGE_SIZE = 10

export function CourseManagementScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const authHydrated = useAuthStore((state) => state.hasHydrated)

  const courses = useCoursesStore((state) => state.courses)
  const coursesHydrated = useCoursesStore((state) => state.hasHydrated)
  const createCourse = useCoursesStore((state) => state.create)
  const updateCourse = useCoursesStore((state) => state.update)
  const removeCourse = useCoursesStore((state) => state.remove)

  const classes = useClassesStore((state) => state.classes)
  const instructors = useInstructorsStore((state) => state.instructors)
  const rooms = useRoomsStore((state) => state.rooms)
  const enrollments = useEnrollmentStore((state) => state.enrollments)

  useEffect(() => {
    if (!authHydrated) return
    if (!user) {
      router.replace("/login")
      return
    }
    if (user.role !== "admin") router.replace("/dashboard")
  }, [authHydrated, user, router])

  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(1)

  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
  const [editing, setEditing] = useState<Course | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState<Course | null>(null)

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (term.length === 0) return courses
    return courses.filter((course) =>
      course.name.toLowerCase().includes(term)
    )
  }, [courses, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  function handleSearchChange(value: string) {
    setSearchTerm(value)
    setPage(1)
  }

  function openCreateDialog() {
    setDialogMode("create")
    setEditing(null)
    setDialogOpen(true)
  }

  function openEditDialog(course: Course) {
    setDialogMode("edit")
    setEditing(course)
    setDialogOpen(true)
  }

  const editingClass = editing
    ? (classes.find((c) => c.id === editing.classId) ?? null)
    : null

  if (!authHydrated || !coursesHydrated || !user || user.role !== "admin")
    return null

  return (
    <div className="min-h-screen bg-muted/40 px-6 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Khoá học
            </h1>
            <p className="text-sm text-muted-foreground">
              Tạo, sửa và xoá khoá học — mỗi khoá học gắn với 1 lớp học (giảng
              viên, phòng học), ngày khai giảng và số lượng đăng ký tối thiểu.
              Khoá học tự động chuyển trạng thái &quot;Không mở khoá học&quot;
              nếu đến ngày khai giảng mà chưa đủ số lượng đăng ký.
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="size-4" />
            Tạo khoá học
          </Button>
        </div>

        <Input
          placeholder="Tìm theo tên khoá học..."
          value={searchTerm}
          onChange={(event) => handleSearchChange(event.target.value)}
          className="max-w-xs"
        />

        <CourseTable
          courses={pageItems}
          classes={classes}
          instructors={instructors}
          rooms={rooms}
          enrollments={enrollments}
          onEdit={openEditDialog}
          onDelete={setDeleting}
        />

        <PaginationControls
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <CourseFormDialog
          mode={dialogMode}
          course={editing}
          cls={editingClass}
          instructors={instructors}
          rooms={rooms}
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) setEditing(null)
          }}
          onSubmit={(values) => {
            if (dialogMode === "create") {
              createCourse(values)
            } else if (editing) {
              updateCourse(editing.id, values)
            }
            setDialogOpen(false)
            setEditing(null)
          }}
        />

        <ConfirmDeleteDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null)
          }}
          itemName={deleting?.name ?? ""}
          onConfirm={() => {
            if (deleting) removeCourse(deleting.id)
          }}
        />
      </div>
    </div>
  )
}
