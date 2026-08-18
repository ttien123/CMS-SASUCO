export type StudentStatus = "active" | "on_leave"

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  active: "Đang học",
  on_leave: "Nghỉ dài hạn",
}

export interface Student {
  id: string
  name: string
  email: string
  phone: string
  status: StudentStatus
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
  "Hồ",
  "Ngô",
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
  "Anh",
  "Bảo",
  "Chi",
  "Duy",
  "Gia",
  "Hạnh",
  "Huy",
  "Khôi",
  "Kiên",
  "Linh",
  "My",
  "Nhi",
  "Phúc",
  "Quỳnh",
  "Thảo",
  "Thư",
  "Trâm",
  "Trung",
  "Tú",
  "Uyên",
  "Vy",
  "Yến",
]

function buildName(index: number) {
  const last = LAST_NAMES[index % LAST_NAMES.length]
  const middle = MIDDLE_NAMES[(index * 5) % MIDDLE_NAMES.length]
  const given = GIVEN_NAMES[(index * 11) % GIVEN_NAMES.length]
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

const STUDENT_COUNT = 42

export const MOCK_STUDENTS: Student[] = Array.from(
  { length: STUDENT_COUNT },
  (_, i) => {
    const index = i + 1
    const name = buildName(index)
    return {
      id: `hv-${String(index).padStart(3, "0")}`,
      name,
      email: `${slugify(name)}${index}@student.cms.vn`,
      phone: `03${String(20000000 + index * 91).slice(0, 8)}`,
      status: index % 7 === 0 ? "on_leave" : "active",
    }
  }
)
