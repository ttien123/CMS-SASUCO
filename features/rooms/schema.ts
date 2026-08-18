import { z } from "zod"

export const roomSchema = z.object({
  code: z.string().min(1, "Vui lòng nhập mã phòng"),
  capacity: z.number().int().min(1, "Sức chứa phải lớn hơn 0"),
  floor: z.string().min(1, "Vui lòng nhập tầng"),
  status: z.enum(["in_use", "maintenance"]),
})

export type RoomFormValues = z.infer<typeof roomSchema>
