import { MOCK_INSTRUCTORS } from "./instructors"

export type UserRole = "admin" | "instructor" | "student"

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  instructor: "Giảng viên",
  student: "Học viên",
}

export interface MockUser {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  /** Chỉ có ở role instructor — liên kết tới hồ sơ giảng viên trong quản lý admin. */
  instructorId?: string
}

export const MOCK_USERS: MockUser[] = [
  {
    id: "u-admin-1",
    name: "Quản trị viên",
    email: "admin@cms.vn",
    password: "123456",
    role: "admin",
  },
  {
    id: "u-instructor-1",
    name: "Nguyễn Văn Giảng",
    email: "giangvien@cms.vn",
    password: "123456",
    role: "instructor",
    instructorId: MOCK_INSTRUCTORS[0].id,
  },
  {
    id: "u-student-1",
    name: "Trần Thị Học",
    email: "hocvien@cms.vn",
    password: "123456",
    role: "student",
  },
]
