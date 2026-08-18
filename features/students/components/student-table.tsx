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
import { STUDENT_STATUS_LABELS, type Student } from "@/lib/mock/students"
import { findClassByStudent } from "@/lib/relations"

interface StudentTableProps {
  students: Student[]
  classes: Class[]
  onEdit: (student: Student) => void
  onDelete: (student: Student) => void
}

export function StudentTable({
  students,
  classes,
  onEdit,
  onDelete,
}: StudentTableProps) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Họ tên</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>SĐT</TableHead>
            <TableHead>Lớp hiện tại</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={6}
                className="text-center text-muted-foreground"
              >
                Không tìm thấy học viên phù hợp.
              </TableCell>
            </TableRow>
          )}
          {students.map((student) => {
            const assignedClass = findClassByStudent(classes, student.id)

            return (
              <TableRow key={student.id}>
                <TableCell className="font-medium text-foreground">
                  {student.name}
                </TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.phone}</TableCell>
                <TableCell>
                  {assignedClass ? assignedClass.name : "Chưa gán"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      student.status === "active" ? "default" : "secondary"
                    }
                  >
                    {STUDENT_STATUS_LABELS[student.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(student)}
                    >
                      <Pencil />
                      <span className="sr-only">Sửa</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(student)}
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
