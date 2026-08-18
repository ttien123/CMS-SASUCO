"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/pagination-controls"
import type { Class } from "@/lib/mock/classes"
import { useAuthStore } from "@/stores/auth-store"
import { useClassesStore } from "@/stores/classes-store"
import { useInstructorsStore } from "@/stores/instructors-store"
import { useRoomsStore } from "@/stores/rooms-store"
import { useStudentsStore } from "@/stores/students-store"

import { ClassEditDialog } from "./components/class-edit-dialog"
import { ClassTable } from "./components/class-table"

const PAGE_SIZE = 10

export function ClassesScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const authHydrated = useAuthStore((state) => state.hasHydrated)

  const classes = useClassesStore((state) => state.classes)
  const classesHydrated = useClassesStore((state) => state.hasHydrated)
  const updateClass = useClassesStore((state) => state.update)
  const removeClass = useClassesStore((state) => state.remove)

  const instructors = useInstructorsStore((state) => state.instructors)
  const rooms = useRoomsStore((state) => state.rooms)
  const students = useStudentsStore((state) => state.students)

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

  const [editing, setEditing] = useState<Class | null>(null)
  const [deleting, setDeleting] = useState<Class | null>(null)

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (term.length === 0) return classes
    return classes.filter((cls) => cls.name.toLowerCase().includes(term))
  }, [classes, searchTerm])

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

  if (!authHydrated || !classesHydrated || !user || user.role !== "admin")
    return null

  return (
    <div className="min-h-screen bg-muted/40 px-6 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Lớp học</h1>
          <p className="text-sm text-muted-foreground">
            Tìm kiếm, sửa và xoá lớp học — mỗi lớp gắn với 1 giảng viên, 1 phòng
            học và danh sách học viên.
          </p>
        </div>

        <Input
          placeholder="Tìm theo tên lớp..."
          value={searchTerm}
          onChange={(event) => handleSearchChange(event.target.value)}
          className="max-w-xs"
        />

        <ClassTable
          classes={pageItems}
          instructors={instructors}
          rooms={rooms}
          onEdit={setEditing}
          onDelete={setDeleting}
        />

        <PaginationControls
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <ClassEditDialog
          cls={editing}
          instructors={instructors}
          rooms={rooms}
          students={students}
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          onSubmit={(values) => {
            if (editing) updateClass(editing.id, values)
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
            if (deleting) removeClass(deleting.id)
          }}
        />
      </div>
    </div>
  )
}
