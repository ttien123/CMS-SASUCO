import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getEnrolledCount, type Enrollment } from "@/lib/course-eligibility"
import { COURSE_STATUS_LABELS, deriveCourseStatus } from "@/lib/course-status"
import type { Class } from "@/lib/mock/classes"
import { DAY_LABELS, type Course } from "@/lib/mock/courses"
import type { Room } from "@/lib/mock/rooms"
import { MOCK_STUDENTS } from "@/lib/mock/students"
import { MOCK_USERS } from "@/lib/mock/users"

function formatSchedule(course: Course) {
  return course.schedule
    .map((s) => `${DAY_LABELS[s.dayOfWeek]} ${s.startTime}–${s.endTime}`)
    .join(" · ")
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN")
}

export function InstructorCourseCard({
  course,
  enrollments,
  classes,
  rooms,
}: {
  course: Course
  enrollments: Enrollment[]
  classes: Class[]
  rooms: Room[]
}) {
  const cls = classes.find((c) => c.id === course.classId) ?? null
  const room = cls ? (rooms.find((r) => r.id === cls.roomId) ?? null) : null
  const roomLabel = room ? `${room.code} · ${room.floor}` : "Chưa gán / đã bị xoá"

  const enrolledCount = getEnrolledCount(course, enrollments)
  const status = deriveCourseStatus(course, enrolledCount)

  const rosterStudents = (cls?.studentIds ?? [])
    .map((id) => MOCK_STUDENTS.find((s) => s.id === id))
    .filter((s): s is (typeof MOCK_STUDENTS)[number] => s !== undefined)

  const liveEnrolledStudents = enrollments
    .filter((e) => e.courseId === course.id)
    .map((e) => MOCK_USERS.find((u) => u.id === e.studentId))
    .filter((u): u is (typeof MOCK_USERS)[number] => u !== undefined)

  const enrolledStudents = [...rosterStudents, ...liveEnrolledStudents]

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
            <Badge variant="secondary">
              {enrolledCount}/{course.capacity} học viên
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 text-sm">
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

        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">Học viên đăng ký</p>
          {enrolledStudents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có học viên đăng ký.
            </p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {enrolledStudents.map((student) => (
                <li key={student.id} className="text-foreground">
                  {student.name}{" "}
                  <span className="text-muted-foreground">
                    ({student.email})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
