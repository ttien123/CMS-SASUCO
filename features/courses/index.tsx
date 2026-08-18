"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { findCoursesByInstructor } from "@/lib/relations"
import { useClassesStore } from "@/stores/classes-store"
import { useCoursesStore } from "@/stores/courses-store"
import { useEnrollmentStore } from "@/stores/enrollment-store"
import { useInstructorsStore } from "@/stores/instructors-store"
import { useRoomsStore } from "@/stores/rooms-store"

import { CourseCard } from "./components/course-card"
import { EnrolledCourses } from "./components/enrolled-courses"
import { InstructorCourseCard } from "./components/instructor-course-card"

export function CourseCatalog({ studentId }: { studentId: string }) {
  const courses = useCoursesStore((state) => state.courses)
  const coursesHydrated = useCoursesStore((state) => state.hasHydrated)

  const enrollments = useEnrollmentStore((state) => state.enrollments)
  const enrollmentsHydrated = useEnrollmentStore((state) => state.hasHydrated)

  const classes = useClassesStore((state) => state.classes)
  const instructors = useInstructorsStore((state) => state.instructors)
  const rooms = useRoomsStore((state) => state.rooms)

  if (!coursesHydrated || !enrollmentsHydrated) return null

  return (
    <Tabs defaultValue="catalog" className="w-full">
      <TabsList>
        <TabsTrigger value="catalog">Khoá học</TabsTrigger>
        <TabsTrigger value="enrolled">Đã đăng ký</TabsTrigger>
      </TabsList>

      <TabsContent value="catalog" className="mt-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              allCourses={courses}
              studentId={studentId}
              enrollments={enrollments}
              classes={classes}
              instructors={instructors}
              rooms={rooms}
            />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="enrolled" className="mt-4">
        <EnrolledCourses
          courses={courses}
          enrollments={enrollments}
          studentId={studentId}
          classes={classes}
          instructors={instructors}
          rooms={rooms}
        />
      </TabsContent>
    </Tabs>
  )
}

export function InstructorCourses({ instructorId }: { instructorId: string }) {
  const courses = useCoursesStore((state) => state.courses)
  const coursesHydrated = useCoursesStore((state) => state.hasHydrated)

  const enrollments = useEnrollmentStore((state) => state.enrollments)
  const enrollmentsHydrated = useEnrollmentStore((state) => state.hasHydrated)

  const classes = useClassesStore((state) => state.classes)
  const rooms = useRoomsStore((state) => state.rooms)

  if (!coursesHydrated || !enrollmentsHydrated) return null

  const assignedCourses = findCoursesByInstructor(courses, classes, instructorId)

  if (assignedCourses.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Bạn chưa được gán khoá học nào.
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {assignedCourses.map((course) => (
        <InstructorCourseCard
          key={course.id}
          course={course}
          enrollments={enrollments}
          classes={classes}
          rooms={rooms}
        />
      ))}
    </div>
  )
}
