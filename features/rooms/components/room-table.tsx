"use client"

import { Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Class } from "@/lib/mock/classes"
import { ROOM_STATUS_LABELS, type Room } from "@/lib/mock/rooms"
import { findClassByRoom } from "@/lib/relations"

interface RoomTableProps {
  rooms: Room[]
  classes: Class[]
  onEdit: (room: Room) => void
  onDelete: (room: Room) => void
}

export function RoomTable({
  rooms,
  classes,
  onEdit,
  onDelete,
}: RoomTableProps) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã phòng</TableHead>
            <TableHead>Tầng</TableHead>
            <TableHead>Sức chứa</TableHead>
            <TableHead>Lớp đang dùng</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground"
              >
                Không tìm thấy phòng học phù hợp.
              </TableCell>
            </TableRow>
          )}
          {rooms.map((room) => {
            const assignedClass = findClassByRoom(classes, room.id)

            return (
              <TableRow key={room.id}>
                <TableCell className="font-medium text-foreground">
                  {room.code}
                </TableCell>
                <TableCell>{room.floor}</TableCell>
                <TableCell>{room.capacity} chỗ</TableCell>
                <TableCell>
                  {assignedClass ? assignedClass.name : "Chưa gán"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={room.status === "in_use" ? "default" : "secondary"}
                  >
                    {ROOM_STATUS_LABELS[room.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(room)}
                    >
                      <Pencil />
                      <span className="sr-only">Sửa</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(room)}
                    >
                      <Trash2 />
                      <span className="sr-only">Xoá</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
