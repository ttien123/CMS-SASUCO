"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/pagination-controls"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  STUDENT_STATUS_LABELS,
  type Student,
  type StudentStatus,
} from "@/lib/mock/students"
import { useAuthStore } from "@/stores/auth-store"
import { useClassesStore } from "@/stores/classes-store"
import { useStudentsStore } from "@/stores/students-store"

import { StudentEditDialog } from "./components/student-edit-dialog"
import { StudentTable } from "./components/student-table"

const PAGE_SIZE = 10

export function StudentsScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const authHydrated = useAuthStore((state) => state.hasHydrated)

  const students = useStudentsStore((state) => state.students)
  const studentsHydrated = useStudentsStore((state) => state.hasHydrated)
  const updateStudent = useStudentsStore((state) => state.update)
  const removeStudent = useStudentsStore((state) => state.remove)

  const classes = useClassesStore((state) => state.classes)

  useEffect(() => {
    if (!authHydrated) return
    if (!user) {
      router.replace("/login")
      return
    }
    if (user.role !== "admin") router.replace("/dashboard")
  }, [authHydrated, user, router])

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<StudentStatus | "all">("all")
  const [page, setPage] = useState(1)

  const [editing, setEditing] = useState<Student | null>(null)
  const [deleting, setDeleting] = useState<Student | null>(null)

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return students.filter((student) => {
      const matchesTerm =
        term.length === 0 ||
        student.name.toLowerCase().includes(term) ||
        student.email.toLowerCase().includes(term)
      const matchesStatus =
        statusFilter === "all" || student.status === statusFilter
      return matchesTerm && matchesStatus
    })
  }, [students, searchTerm, statusFilter])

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

  function handleStatusChange(value: StudentStatus | "all") {
    setStatusFilter(value)
    setPage(1)
  }

  if (!authHydrated || !studentsHydrated || !user || user.role !== "admin")
    return null

  return (
    <div className="min-h-screen bg-muted/40 px-6 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Học viên</h1>
          <p className="text-sm text-muted-foreground">
            Tìm kiếm, sửa và xoá hồ sơ học viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Tìm theo tên hoặc email..."
            value={searchTerm}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="max-w-xs"
          />
          <Select
            items={{ all: "Tất cả trạng thái", ...STUDENT_STATUS_LABELS }}
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusChange(value as StudentStatus | "all")
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="active">
                {STUDENT_STATUS_LABELS.active}
              </SelectItem>
              <SelectItem value="on_leave">
                {STUDENT_STATUS_LABELS.on_leave}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <StudentTable
          students={pageItems}
          classes={classes}
          onEdit={setEditing}
          onDelete={setDeleting}
        />

        <PaginationControls
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <StudentEditDialog
          student={editing}
          classes={classes}
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          onSubmit={(values) => {
            if (editing) updateStudent(editing.id, values)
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
            if (deleting) removeStudent(deleting.id)
          }}
        />
      </div>
    </div>
  )
}
