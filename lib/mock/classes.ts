import { MOCK_INSTRUCTORS } from "./instructors"
import { MOCK_ROOMS } from "./rooms"
import { MOCK_STUDENTS } from "./students"

export interface Class {
  id: string
  name: string
  instructorId: string
  roomId: string
  studentIds: string[]
}

const SUBJECTS = ["Toán", "Lý", "Hoá", "Anh", "Văn", "Tin"]
const GRADES = [6, 7, 8, 9, 10, 11, 12]
const SECTIONS = ["A", "B", "C"]

const CLASS_COUNT = 20

const GENERATED_CLASSES: Class[] = Array.from(
  { length: CLASS_COUNT },
  (_, i) => {
    const index = i + 1
    const subject = SUBJECTS[i % SUBJECTS.length]
    const grade = GRADES[i % GRADES.length]
    const section = SECTIONS[i % SECTIONS.length]

    const instructor = MOCK_INSTRUCTORS[i % MOCK_INSTRUCTORS.length]
    const room = MOCK_ROOMS[i % MOCK_ROOMS.length]

    const size = 2 + (i % 4)
    const start = (i * 2) % MOCK_STUDENTS.length
    const studentIds = Array.from({ length: size }, (_, j) => {
      const student = MOCK_STUDENTS[(start + j) % MOCK_STUDENTS.length]
      return student.id
    })

    return {
      id: `lh-${String(index).padStart(3, "0")}`,
      name: `${subject} ${grade}${section}`,
      instructorId: instructor.id,
      roomId: room.id,
      studentIds,
    }
  }
)

/** Lớp học đi kèm 1-1 với các khoá học ở lib/mock/courses.ts. */
const COURSE_CLASSES: Class[] = [
  {
    id: "lh-c-web-co-ban",
    name: "Lớp Lập trình Web cơ bản",
    instructorId: MOCK_INSTRUCTORS[0].id,
    roomId: MOCK_ROOMS[0].id,
    studentIds: [
      MOCK_STUDENTS[0].id,
      MOCK_STUDENTS[1].id,
      MOCK_STUDENTS[2].id,
    ],
  },
  {
    id: "lh-c-uiux",
    name: "Lớp Thiết kế UI/UX",
    instructorId: MOCK_INSTRUCTORS[1].id,
    roomId: MOCK_ROOMS[1].id,
    studentIds: [MOCK_STUDENTS[3].id, MOCK_STUDENTS[4].id],
  },
  {
    id: "lh-c-web-nang-cao",
    name: "Lớp Lập trình Web nâng cao",
    instructorId: MOCK_INSTRUCTORS[0].id,
    roomId: MOCK_ROOMS[2].id,
    studentIds: [
      MOCK_STUDENTS[5].id,
      MOCK_STUDENTS[6].id,
      MOCK_STUDENTS[7].id,
    ],
  },
  {
    id: "lh-c-nhiep-anh",
    name: "Lớp Nhiếp ảnh cơ bản",
    instructorId: MOCK_INSTRUCTORS[3].id,
    roomId: MOCK_ROOMS[3].id,
    studentIds: [MOCK_STUDENTS[8].id, MOCK_STUDENTS[9].id],
  },
  {
    id: "lh-c-marketing-so",
    name: "Lớp Marketing số",
    instructorId: MOCK_INSTRUCTORS[0].id,
    roomId: MOCK_ROOMS[4].id,
    studentIds: [
      MOCK_STUDENTS[10].id,
      MOCK_STUDENTS[11].id,
      MOCK_STUDENTS[12].id,
    ],
  },
  {
    id: "lh-c-excel",
    name: "Lớp Excel văn phòng",
    instructorId: MOCK_INSTRUCTORS[5].id,
    roomId: MOCK_ROOMS[5].id,
    studentIds: [MOCK_STUDENTS[13].id, MOCK_STUDENTS[14].id],
  },
]

export const MOCK_CLASSES: Class[] = [...GENERATED_CLASSES, ...COURSE_CLASSES]
