import type { Course } from "@/lib/mock/courses"

export type CourseStatus = "upcoming" | "ongoing" | "not_opened"

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  upcoming: "Sắp khai giảng",
  ongoing: "Đang diễn ra",
  not_opened: "Không mở khoá học",
}

/**
 * Trạng thái khoá học được tính lại mỗi lần render, không lưu trữ:
 * chưa đến ngày khai giảng -> sắp khai giảng; đến/qua ngày khai giảng thì
 * dựa vào số lượng đăng ký so với minEnrollment để quyết định mở hay không.
 */
export function deriveCourseStatus(
  course: Course,
  enrolledCount: number,
  now: Date = new Date()
): CourseStatus {
  const openingDate = new Date(course.openingDate)
  if (now < openingDate) return "upcoming"
  return enrolledCount >= course.minEnrollment ? "ongoing" : "not_opened"
}
