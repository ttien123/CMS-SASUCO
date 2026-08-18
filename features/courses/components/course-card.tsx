"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  canEnroll,
  getEnrolledCount,
  type Enrollment,
} from "@/lib/course-eligibility"
import { COURSE_STATUS_LABELS, deriveCourseStatus } from "@/lib/course-status"
import { DAY_LABELS, type Course } from "@/lib/mock/courses"
import type { Class } from "@/lib/mock/classes"
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import { resolveCourseInstructorAndRoom } from "@/lib/relations"
import { useEnrollmentStore } from "@/stores/enrollment-store"

function formatSchedule(course: Course) {
  return course.schedule
    .map((s) => `${DAY_LABELS[s.dayOfWeek]} ${s.startTime}–${s.endTime}`)
    .join(" · ")
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN")
}

export function CourseCard({
  course,
  allCourses,
  studentId,
  enrollments,
  classes,
  instructors,
  rooms,
}: {
  course: Course
  allCourses: Course[]
  studentId: string
  enrollments: Enrollment[]
  classes: Class[]
  instructors: Instructor[]
  rooms: Room[]
}) {
  const enroll = useEnrollmentStore((state) => state.enroll)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const enrolledCount = getEnrolledCount(course, enrollments)
  const seatsLeft = course.capacity - enrolledCount
  const check = canEnroll({ course, allCourses, studentId, enrollments })
  const status = deriveCourseStatus(course, enrolledCount)
  const { instructorName, roomLabel } = resolveCourseInstructorAndRoom(
    course,
    classes,
    instructors,
    rooms
  )

  const enrollBlockedByStatus = status === "ongoing" || status === "not_opened"

  async function handleEnroll() {
    setError(null)
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 300))

    const result = enroll(studentId, course.id)
    if (!result.ok) setError(result.message ?? "Không thể đăng ký")
    setSubmitting(false)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{course.name}</CardTitle>
          <div className="flex flex-col items-end gap-1">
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
            <Badge variant={seatsLeft > 0 ? "secondary" : "destructive"}>
              {seatsLeft > 0 ? `Còn ${seatsLeft} chỗ` : "Đã đầy"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{course.description}</p>
        <div className="flex flex-col gap-1 text-sm">
          <p>
            Giảng viên:{" "}
            <span className="text-foreground">{instructorName}</span>
          </p>
          <p>
            Phòng học: <span className="text-foreground">{roomLabel}</span>
          </p>
          <p>
            Lịch học:{" "}
            <span className="text-foreground">{formatSchedule(course)}</span>
          </p>
          <p>
            Khai giảng:{" "}
            <span className="text-foreground">
              {formatDate(course.openingDate)}
            </span>{" "}
            · Kết thúc:{" "}
            <span className="text-foreground">
              {formatDate(course.endDate)}
            </span>
          </p>
        </div>

        {check.reason === "already-enrolled" ? (
          <Badge variant="secondary" className="w-fit">
            Đã đăng ký
          </Badge>
        ) : (
          <>
            <Button
              onClick={handleEnroll}
              disabled={!check.ok || enrollBlockedByStatus || submitting}
              className="w-full"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              Đăng ký
            </Button>
            {!check.ok && (
              <p className="text-sm text-muted-foreground">{check.message}</p>
            )}
            {check.ok && enrollBlockedByStatus && (
              <p className="text-sm text-muted-foreground">
                {status === "not_opened"
                  ? "Khoá học không đủ số lượng đăng ký tối thiểu nên không mở."
                  : "Khoá học đã bắt đầu, không thể đăng ký thêm."}
              </p>
            )}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </>
        )}
      </CardContent>
    </Card>
  )
}
