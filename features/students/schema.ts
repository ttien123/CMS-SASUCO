import { z } from "zod"

export const studentSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.email("Email không hợp lệ"),
  phone: z.string().min(8, "Số điện thoại không hợp lệ"),
  status: z.enum(["active", "on_leave"]),
})

export type StudentFormValues = z.infer<typeof studentSchema>
