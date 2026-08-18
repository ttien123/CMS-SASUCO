import type { Course, CourseSchedule } from "@/lib/mock/courses"

export interface Enrollment {
  studentId: string
  courseId: string
  enrolledAt: string
}

export type EnrollmentBlockReason =
  | "already-enrolled"
  | "registration-not-open"
  | "registration-closed"
  | "full"
  | "schedule-conflict"

export interface EnrollmentCheckResult {
  ok: boolean
  reason?: EnrollmentBlockReason
  message?: string
}

export function getEnrolledCount(
  course: Course,
  enrollments: Enrollment[]
): number {
  return (
    course.seatsTakenByOthers +
    enrollments.filter((e) => e.courseId === course.id).length
  )
}

function schedulesOverlap(a: CourseSchedule, b: CourseSchedule): boolean {
  if (a.dayOfWeek !== b.dayOfWeek) return false
  return a.startTime < b.endTime && b.startTime < a.endTime
}

function hasScheduleConflict(course: Course, otherCourses: Course[]): boolean {
  return otherCourses.some(
    (other) =>
      other.id !== course.id &&
      course.schedule.some((s1) =>
        other.schedule.some((s2) => schedulesOverlap(s1, s2))
      )
  )
}

export function canEnroll(params: {
  course: Course
  allCourses: Course[]
  studentId: string
  enrollments: Enrollment[]
  now?: Date
}): EnrollmentCheckResult {
  const {
    course,
    allCourses,
    studentId,
    enrollments,
    now = new Date(),
  } = params

  const alreadyEnrolled = enrollments.some(
    (e) => e.studentId === studentId && e.courseId === course.id
  )
  if (alreadyEnrolled) {
    return {
      ok: false,
      reason: "already-enrolled",
      message: "Đã đăng ký khoá này",
    }
  }

  const opensAt = new Date(course.registrationOpensAt)
  const closesAt = new Date(course.registrationClosesAt)
  if (now < opensAt) {
    return {
      ok: false,
      reason: "registration-not-open",
      message: "Chưa đến thời gian mở đăng ký",
    }
  }
  if (now > closesAt) {
    return {
      ok: false,
      reason: "registration-closed",
      message: "Đã hết hạn đăng ký",
    }
  }

  if (getEnrolledCount(course, enrollments) >= course.capacity) {
    return { ok: false, reason: "full", message: "Đã đủ số lượng học viên" }
  }

  const studentCourseIds = enrollments
    .filter((e) => e.studentId === studentId)
    .map((e) => e.courseId)
  const studentCourses = allCourses.filter((c) =>
    studentCourseIds.includes(c.id)
  )
  if (hasScheduleConflict(course, studentCourses)) {
    return {
      ok: false,
      reason: "schedule-conflict",
      message: "Trùng lịch với khoá học đã đăng ký",
    }
  }

  return { ok: true }
}
