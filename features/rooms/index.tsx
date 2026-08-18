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
  ROOM_STATUS_LABELS,
  type Room,
  type RoomStatus,
} from "@/lib/mock/rooms"
import { useAuthStore } from "@/stores/auth-store"
import { useClassesStore } from "@/stores/classes-store"
import { useRoomsStore } from "@/stores/rooms-store"

import { RoomEditDialog } from "./components/room-edit-dialog"
import { RoomTable } from "./components/room-table"

const PAGE_SIZE = 10

export function RoomsScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const authHydrated = useAuthStore((state) => state.hasHydrated)

  const rooms = useRoomsStore((state) => state.rooms)
  const roomsHydrated = useRoomsStore((state) => state.hasHydrated)
  const updateRoom = useRoomsStore((state) => state.update)
  const removeRoom = useRoomsStore((state) => state.remove)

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
  const [statusFilter, setStatusFilter] = useState<RoomStatus | "all">("all")
  const [page, setPage] = useState(1)

  const [editing, setEditing] = useState<Room | null>(null)
  const [deleting, setDeleting] = useState<Room | null>(null)

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return rooms.filter((room) => {
      const matchesTerm =
        term.length === 0 || room.code.toLowerCase().includes(term)
      const matchesStatus =
        statusFilter === "all" || room.status === statusFilter
      return matchesTerm && matchesStatus
    })
  }, [rooms, searchTerm, statusFilter])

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

  function handleStatusChange(value: RoomStatus | "all") {
    setStatusFilter(value)
    setPage(1)
  }

  if (!authHydrated || !roomsHydrated || !user || user.role !== "admin")
    return null

  return (
    <div className="min-h-screen bg-muted/40 px-6 py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Phòng học</h1>
          <p className="text-sm text-muted-foreground">
            Tìm kiếm, sửa và xoá phòng học.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Tìm theo mã phòng..."
            value={searchTerm}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="max-w-xs"
          />
          <Select
            items={{ all: "Tất cả trạng thái", ...ROOM_STATUS_LABELS }}
            value={statusFilter}
            onValueChange={(value) =>
              handleStatusChange(value as RoomStatus | "all")
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả trạng thái</SelectItem>
              <SelectItem value="in_use">
                {ROOM_STATUS_LABELS.in_use}
              </SelectItem>
              <SelectItem value="maintenance">
                {ROOM_STATUS_LABELS.maintenance}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <RoomTable
          rooms={pageItems}
          classes={classes}
          onEdit={setEditing}
          onDelete={setDeleting}
        />

        <PaginationControls
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <RoomEditDialog
          room={editing}
          classes={classes}
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null)
          }}
          onSubmit={(values) => {
            if (editing) updateRoom(editing.id, values)
            setEditing(null)
          }}
        />

        <ConfirmDeleteDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null)
          }}
          itemName={deleting?.code ?? ""}
          onConfirm={() => {
            if (deleting) removeRoom(deleting.id)
          }}
        />
      </div>
    </div>
  )
}
