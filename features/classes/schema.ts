import { z } from "zod"

export const classSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên lớp"),
  instructorId: z.string().min(1, "Vui lòng chọn giảng viên"),
  roomId: z.string().min(1, "Vui lòng chọn phòng học"),
  studentIds: z.array(z.string()),
})

export type ClassFormValues = z.infer<typeof classSchema>
