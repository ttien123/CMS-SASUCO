import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Enrollment } from "@/lib/course-eligibility"
import { getEnrolledCount } from "@/lib/course-eligibility"
import { COURSE_STATUS_LABELS, deriveCourseStatus } from "@/lib/course-status"
import { DAY_LABELS, type Course } from "@/lib/mock/courses"
import type { Class } from "@/lib/mock/classes"
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import { resolveCourseInstructorAndRoom } from "@/lib/relations"

function formatSchedule(course: Course) {
  return course.schedule
    .map((s) => `${DAY_LABELS[s.dayOfWeek]} ${s.startTime}–${s.endTime}`)
    .join(" · ")
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN")
}

export function EnrolledCourses({
  courses,
  enrollments,
  studentId,
  classes,
  instructors,
  rooms,
}: {
  courses: Course[]
  enrollments: Enrollment[]
  studentId: string
  classes: Class[]
  instructors: Instructor[]
  rooms: Room[]
}) {
  const enrolledCourses = courses.filter((course) =>
    enrollments.some(
      (e) => e.studentId === studentId && e.courseId === course.id
    )
  )

  if (enrolledCourses.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Bạn chưa đăng ký khoá học nào.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {enrolledCourses.map((course) => {
        const { instructorName, roomLabel } = resolveCourseInstructorAndRoom(
          course,
          classes,
          instructors,
          rooms
        )
        const status = deriveCourseStatus(
          course,
          getEnrolledCount(course, enrollments)
        )

        return (
          <Card key={course.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle>{course.name}</CardTitle>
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
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <p>
                Giảng viên:{" "}
                <span className="text-foreground">{instructorName}</span>
              </p>
              <p>
                Phòng học: <span className="text-foreground">{roomLabel}</span>
              </p>
              <p>
                Lịch học:{" "}
                <span className="text-foreground">
                  {formatSchedule(course)}
                </span>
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
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
