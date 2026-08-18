import type { Class } from "@/lib/mock/classes"
import type { Course } from "@/lib/mock/courses"
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"

export function findClassByInstructor(classes: Class[], instructorId: string) {
  return classes.find((cls) => cls.instructorId === instructorId) ?? null
}

export function findClassByStudent(classes: Class[], studentId: string) {
  return classes.find((cls) => cls.studentIds.includes(studentId)) ?? null
}

export function findClassByRoom(classes: Class[], roomId: string) {
  return classes.find((cls) => cls.roomId === roomId) ?? null
}

/** Các khoá học được gán cho 1 giảng viên, thông qua lớp học đi kèm. */
export function findCoursesByInstructor(
  courses: Course[],
  classes: Class[],
  instructorId: string
): Course[] {
  const classIds = classes
    .filter((cls) => cls.instructorId === instructorId)
    .map((cls) => cls.id)
  return courses.filter((course) => classIds.includes(course.classId))
}

const CHUA_GAN = "Chưa gán / đã bị xoá"

/** Suy ra giảng viên + phòng học của 1 khoá học thông qua lớp học đi kèm. */
export function resolveCourseInstructorAndRoom(
  course: Course,
  classes: Class[],
  instructors: Instructor[],
  rooms: Room[]
) {
  const cls = classes.find((c) => c.id === course.classId) ?? null
  const instructor = cls
    ? (instructors.find((i) => i.id === cls.instructorId) ?? null)
    : null
  const room = cls ? (rooms.find((r) => r.id === cls.roomId) ?? null) : null

  return {
    instructorName: instructor?.name ?? CHUA_GAN,
    roomLabel: room ? `${room.code} · ${room.floor}` : CHUA_GAN,
  }
}
