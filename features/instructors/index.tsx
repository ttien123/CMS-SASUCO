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
  INSTRUCTOR_STATUS_LABELS,
  type Instructor,
  type InstructorStatus,
} from "@/lib/mock/instructors"
import { useAuthStore } from "@/stores/auth-store"
import { useClassesStore } from "@/stores/classes-store"
import { useInstructorsStore } from "@/stores/instructors-store"
import { useRoomsStore } from "@/stores/rooms-store"
import { useStudentsStore } from "@/stores/students-store"

import { InstructorEditDialog } from "./components/instructor-edit-dialog"
import { InstructorTable } from "./components/instructor-table"

const PAGE_SIZE = 10

export function InstructorsScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const authHydrated = useAuthStore((state) => state.hasHydrated)

  const instructors = useInstructorsStore((state) => state.instructors)
  const instructorsHydrated = useInstructorsStore((state) => state.hasHydrated)
  const updateInstructor = useInstructorsStore((state) => state.update)
  const removeInstructor = useInstructorsStore((state) => state.remove)

  const classes = useClassesStore((state) => state.classes)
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
  const [statusFilter, setStatusFilter] = useState<InstructorStatus | "all">(
    "all"
  )
  const [page, setPage] = useState(1)

  const [editing, setEditing] = useState<Instructor | null>(null)
  const [deleting, setDeleting] = useState<Instructor | null>(null)

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return instructors.filter((instructor) => {
      const matchesTerm =
        term.length === 0 ||
        instructor.name.toLowerCase().includes(term) ||
        instructor.email.toLowerCase().includes(term)
      const matchesStatus =
        statusFilter === "all" || instructor.status === statusFilter
      return matchesTerm && matchesStatus
    })
  }, [instructors, searchTerm, statusFilter])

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

  function handleStatusChange(value: InstructorStatus | "all") {
    setStatusFilter(value)
    setPage(1)
  }

  if (!authHydrated || !instructorsHydrated || !user || user.role !== "admin")
    return null

  return (
    <div className="min-h-screen bg-muted/40 px-6 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Giảng viên</h1>
          <p className="text-sm text-muted-foreground">
            Tìm kiếm, sửa và xoá hồ sơ giảng viên.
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
            items={{ all: "Tất cả trạng thái", ...INSTRUCTOR_STATUS_LABELS }}
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusChange(value as InstructorStatus | "all")
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="active">
                {INSTRUCTOR_STATUS_LABELS.active}
              </SelectItem>
              <SelectItem value="on_leave">
                {INSTRUCTOR_STATUS_LABELS.on_leave}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <InstructorTable
          instructors={pageItems}
          classes={classes}
          rooms={rooms}
          onEdit={setEditing}
          onDelete={setDeleting}
        />

        <PaginationControls
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <InstructorEditDialog
          instructor={editing}
          classes={classes}
          rooms={rooms}
          students={students}
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          onSubmit={(values) => {
            if (editing) updateInstructor(editing.id, values)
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
            if (deleting) removeInstructor(deleting.id)
          }}
        />
      </div>
    </div>
  )
}
