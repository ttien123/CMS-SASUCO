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
import {
  INSTRUCTOR_STATUS_LABELS,
  type Instructor,
} from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import { findClassByInstructor } from "@/lib/relations"

interface InstructorTableProps {
  instructors: Instructor[]
  classes: Class[]
  rooms: Room[]
  onEdit: (instructor: Instructor) => void
  onDelete: (instructor: Instructor) => void
}

export function InstructorTable({
  instructors,
  classes,
  rooms,
  onEdit,
  onDelete,
}: InstructorTableProps) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Họ tên</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>SĐT</TableHead>
            <TableHead>Chuyên môn</TableHead>
            <TableHead>Lớp đang dạy</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {instructors.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center text-muted-foreground"
              >
                Không tìm thấy giảng viên phù hợp.
              </TableCell>
            </TableRow>
          )}
          {instructors.map((instructor) => {
            const assignedClass = findClassByInstructor(classes, instructor.id)
            const room = assignedClass
              ? (rooms.find((r) => r.id === assignedClass.roomId) ?? null)
              : null

            return (
              <TableRow key={instructor.id}>
                <TableCell className="font-medium text-foreground">
                  {instructor.name}
                </TableCell>
                <TableCell>{instructor.email}</TableCell>
                <TableCell>{instructor.phone}</TableCell>
                <TableCell>{instructor.specialty}</TableCell>
                <TableCell>
                  {assignedClass
                    ? `${assignedClass.name} · ${room?.code ?? "chưa gán"}`
                    : "Chưa gán"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      instructor.status === "active" ? "default" : "secondary"
                    }
                  >
                    {INSTRUCTOR_STATUS_LABELS[instructor.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(instructor)}
                    >
                      <Pencil />
                      <span className="sr-only">Sửa</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(instructor)}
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
