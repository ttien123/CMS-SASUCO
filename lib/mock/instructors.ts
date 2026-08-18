export type InstructorStatus = "active" | "on_leave"

export const INSTRUCTOR_STATUS_LABELS: Record<InstructorStatus, string> = {
  active: "Đang hoạt động",
  on_leave: "Nghỉ dài hạn",
}

export interface Instructor {
  id: string
  name: string
  email: string
  phone: string
  specialty: string
  status: InstructorStatus
}

const LAST_NAMES = [
  "Nguyễn",
  "Trần",
  "Lê",
  "Phạm",
  "Hoàng",
  "Huỳnh",
  "Vũ",
  "Đặng",
  "Bùi",
  "Đỗ",
]

const MIDDLE_NAMES = [
  "Văn",
  "Thị",
  "Hữu",
  "Minh",
  "Ngọc",
  "Quang",
  "Thanh",
  "Xuân",
]

const GIVEN_NAMES = [
  "An",
  "Bình",
  "Cường",
  "Dung",
  "Giang",
  "Hà",
  "Hải",
  "Hùng",
  "Khánh",
  "Lan",
  "Linh",
  "Long",
  "Mai",
  "Nam",
  "Nga",
  "Phong",
  "Quân",
  "Sơn",
  "Thảo",
  "Trang",
  "Tuấn",
  "Việt",
  "Yến",
  "Đức",
]

const SPECIALTIES = [
  "Toán",
  "Vật lý",
  "Hoá học",
  "Tiếng Anh",
  "Ngữ văn",
  "Tin học",
  "Sinh học",
  "Lịch sử",
]

function buildName(index: number) {
  const last = LAST_NAMES[index % LAST_NAMES.length]
  const middle = MIDDLE_NAMES[(index * 3) % MIDDLE_NAMES.length]
  const given = GIVEN_NAMES[(index * 7) % GIVEN_NAMES.length]
  return `${last} ${middle} ${given}`
}

function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .split(" ")
    .join(".")
}

const INSTRUCTOR_COUNT = 24

export const MOCK_INSTRUCTORS: Instructor[] = Array.from(
  { length: INSTRUCTOR_COUNT },
  (_, i) => {
    const index = i + 1
    const name = buildName(index)
    return {
      id: `gv-${String(index).padStart(3, "0")}`,
      name,
      email: `${slugify(name)}${index}@cms.vn`,
      phone: `09${String(10000000 + index * 137).slice(0, 8)}`,
      specialty: SPECIALTIES[index % SPECIALTIES.length],
      status: index % 6 === 0 ? "on_leave" : "active",
    }
  }
)

// Trùng tên với tài khoản demo đăng nhập giảng viên (lib/mock/users.ts,
// u-instructor-1) để màn "Khoá học của tôi" khớp được với khoá học seed.
MOCK_INSTRUCTORS[0].name = "Nguyễn Văn Giảng"
