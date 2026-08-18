"use client"

import { Pencil, Trash2 } from "lucide-react"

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
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"

interface ClassTableProps {
  classes: Class[]
  instructors: Instructor[]
  rooms: Room[]
  onEdit: (cls: Class) => void
  onDelete: (cls: Class) => void
}

export function ClassTable({
  classes,
  instructors,
  rooms,
  onEdit,
  onDelete,
}: ClassTableProps) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên lớp</TableHead>
            <TableHead>Giảng viên</TableHead>
            <TableHead>Phòng học</TableHead>
            <TableHead>Sĩ số</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {classes.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground"
              >
                Không tìm thấy lớp học phù hợp.
              </TableCell>
            </TableRow>
          )}
          {classes.map((cls) => {
            const instructor = instructors.find(
              (i) => i.id === cls.instructorId
            )
            const room = rooms.find((r) => r.id === cls.roomId)

            return (
              <TableRow key={cls.id}>
                <TableCell className="font-medium text-foreground">
                  {cls.name}
                </TableCell>
                <TableCell>{instructor?.name ?? "Chưa gán"}</TableCell>
                <TableCell>{room?.code ?? "Chưa gán"}</TableCell>
                <TableCell>{cls.studentIds.length} học viên</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(cls)}
                    >
                      <Pencil />
                      <span className="sr-only">Sửa</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(cls)}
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
