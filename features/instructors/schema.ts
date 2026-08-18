import { z } from "zod"

export const instructorSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.email("Email không hợp lệ"),
  phone: z.string().min(8, "Số điện thoại không hợp lệ"),
  specialty: z.string().min(1, "Vui lòng nhập chuyên môn"),
  status: z.enum(["active", "on_leave"]),
})

export type InstructorFormValues = z.infer<typeof instructorSchema>
