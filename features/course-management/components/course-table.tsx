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
import type { Enrollment } from "@/lib/course-eligibility"
import { getEnrolledCount } from "@/lib/course-eligibility"
import { COURSE_STATUS_LABELS, deriveCourseStatus } from "@/lib/course-status"
import type { Class } from "@/lib/mock/classes"
import type { Course } from "@/lib/mock/courses"
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import { resolveCourseInstructorAndRoom } from "@/lib/relations"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN")
}

interface CourseTableProps {
  courses: Course[]
  classes: Class[]
  instructors: Instructor[]
  rooms: Room[]
  enrollments: Enrollment[]
  onEdit: (course: Course) => void
  onDelete: (course: Course) => void
}

export function CourseTable({
  courses,
  classes,
  instructors,
  rooms,
  enrollments,
  onEdit,
  onDelete,
}: CourseTableProps) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên khoá học</TableHead>
            <TableHead>Giảng viên</TableHead>
            <TableHead>Phòng học</TableHead>
            <TableHead>Khai giảng</TableHead>
            <TableHead>Đăng ký</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center text-muted-foreground"
              >
                Không tìm thấy khoá học phù hợp.
              </TableCell>
            </TableRow>
          )}
          {courses.map((course) => {
            const { instructorName, roomLabel } = resolveCourseInstructorAndRoom(
              course,
              classes,
              instructors,
              rooms
            )
            const enrolledCount = getEnrolledCount(course, enrollments)
            const status = deriveCourseStatus(course, enrolledCount)

            return (
              <TableRow key={course.id}>
                <TableCell className="font-medium text-foreground">
                  {course.name}
                </TableCell>
                <TableCell>{instructorName}</TableCell>
                <TableCell>{roomLabel}</TableCell>
                <TableCell>{formatDate(course.openingDate)}</TableCell>
                <TableCell>
                  {enrolledCount}/{course.minEnrollment} tối thiểu ·{" "}
                  {course.capacity} tối đa
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      status === "not_opened"
                        ? "destructive"
                        : status === "ongoing"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {COURSE_STATUS_LABELS[status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(course)}
                    >
                      <Pencil />
                      <span className="sr-only">Sửa</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(course)}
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
