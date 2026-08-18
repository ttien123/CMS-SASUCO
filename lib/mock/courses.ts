export interface CourseSchedule {
  /** ISO weekday: 1 = Thứ 2 ... 7 = Chủ nhật */
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7
  startTime: string
  endTime: string
}

export interface Course {
  id: string
  name: string
  description: string
  /** Lớp học đi kèm (1 khoá học = 1 lớp học) — nguồn dữ liệu cho giảng viên/phòng/học viên. */
  classId: string
  schedule: CourseSchedule[]
  capacity: number
  /** Seats already taken by other (non-mock) students — baseline for the capacity demo. */
  seatsTakenByOthers: number
  /** Số lượng đăng ký tối thiểu để khoá học được mở. */
  minEnrollment: number
  registrationOpensAt: string
  registrationClosesAt: string
  /** Ngày khai giảng — mốc để tự động xét trạng thái mở/không mở khoá. */
  openingDate: string
  endDate: string
}

export const DAY_LABELS: Record<CourseSchedule["dayOfWeek"], string> = {
  1: "Thứ 2",
  2: "Thứ 3",
  3: "Thứ 4",
  4: "Thứ 5",
  5: "Thứ 6",
  6: "Thứ 7",
  7: "Chủ nhật",
}

export const MOCK_COURSES: Course[] = [
  {
    id: "c-web-co-ban",
    name: "Lập trình Web cơ bản",
    description: "HTML, CSS, JavaScript cơ bản cho người mới bắt đầu.",
    classId: "lh-c-web-co-ban",
    schedule: [
      { dayOfWeek: 1, startTime: "18:00", endTime: "20:00" },
      { dayOfWeek: 3, startTime: "18:00", endTime: "20:00" },
    ],
    capacity: 30,
    seatsTakenByOthers: 10,
    minEnrollment: 8,
    registrationOpensAt: "2026-08-01T00:00:00",
    registrationClosesAt: "2026-08-30T23:59:59",
    openingDate: "2026-09-01T00:00:00",
    endDate: "2026-11-15T00:00:00",
  },
  {
    id: "c-uiux",
    name: "Thiết kế UI/UX",
    description: "Nguyên lý thiết kế giao diện và trải nghiệm người dùng.",
    classId: "lh-c-uiux",
    schedule: [{ dayOfWeek: 2, startTime: "19:00", endTime: "21:00" }],
    capacity: 20,
    seatsTakenByOthers: 5,
    minEnrollment: 6,
    registrationOpensAt: "2026-08-01T00:00:00",
    registrationClosesAt: "2026-08-30T23:59:59",
    openingDate: "2026-09-05T00:00:00",
    endDate: "2026-11-20T00:00:00",
  },
  {
    id: "c-web-nang-cao",
    name: "Lập trình Web nâng cao",
    description: "React, Next.js và xây dựng ứng dụng web thực tế.",
    classId: "lh-c-web-nang-cao",
    schedule: [{ dayOfWeek: 1, startTime: "18:30", endTime: "20:30" }],
    capacity: 25,
    seatsTakenByOthers: 8,
    minEnrollment: 5,
    registrationOpensAt: "2026-07-10T00:00:00",
    registrationClosesAt: "2026-08-05T23:59:59",
    openingDate: "2026-08-10T00:00:00",
    endDate: "2026-11-10T00:00:00",
  },
  {
    id: "c-nhiep-anh",
    name: "Nhiếp ảnh cơ bản",
    description: "Kỹ thuật chụp ảnh căn bản và hậu kỳ.",
    classId: "lh-c-nhiep-anh",
    schedule: [{ dayOfWeek: 6, startTime: "09:00", endTime: "11:00" }],
    capacity: 15,
    seatsTakenByOthers: 4,
    minEnrollment: 10,
    registrationOpensAt: "2026-07-01T00:00:00",
    registrationClosesAt: "2026-08-10T23:59:59",
    openingDate: "2026-08-15T00:00:00",
    endDate: "2026-10-15T00:00:00",
  },
  {
    id: "c-marketing-so",
    name: "Marketing số",
    description: "SEO, quảng cáo và chiến lược marketing trên nền tảng số.",
    classId: "lh-c-marketing-so",
    schedule: [{ dayOfWeek: 4, startTime: "18:00", endTime: "20:00" }],
    capacity: 20,
    seatsTakenByOthers: 3,
    minEnrollment: 8,
    registrationOpensAt: "2026-09-01T00:00:00",
    registrationClosesAt: "2026-09-15T23:59:59",
    openingDate: "2026-09-20T00:00:00",
    endDate: "2026-12-01T00:00:00",
  },
  {
    id: "c-excel",
    name: "Excel văn phòng",
    description: "Excel ứng dụng cho công việc văn phòng.",
    classId: "lh-c-excel",
    schedule: [{ dayOfWeek: 5, startTime: "18:00", endTime: "20:00" }],
    capacity: 20,
    seatsTakenByOthers: 6,
    minEnrollment: 4,
    registrationOpensAt: "2026-07-01T00:00:00",
    registrationClosesAt: "2026-08-05T23:59:59",
    openingDate: "2026-08-10T00:00:00",
    endDate: "2026-10-20T00:00:00",
  },
]
