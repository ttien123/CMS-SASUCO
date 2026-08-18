import { z } from "zod"

export const courseSchema = z
  .object({
    name: z.string().min(1, "Vui lòng nhập tên khoá học"),
    description: z.string().min(1, "Vui lòng nhập mô tả"),
    instructorId: z.string().min(1, "Vui lòng chọn giảng viên"),
    roomId: z.string().min(1, "Vui lòng chọn phòng học"),
    capacity: z.number().int().min(1, "Sức chứa tối thiểu là 1"),
    minEnrollment: z.number().int().min(1, "Số lượng tối thiểu là 1"),
    scheduleDays: z
      .array(z.number().int().min(1).max(7))
      .min(1, "Chọn ít nhất 1 ngày học trong tuần"),
    startTime: z.string().min(1, "Vui lòng nhập giờ bắt đầu"),
    endTime: z.string().min(1, "Vui lòng nhập giờ kết thúc"),
    registrationOpensAt: z.string().min(1, "Vui lòng chọn ngày mở đăng ký"),
    registrationClosesAt: z.string().min(1, "Vui lòng chọn ngày đóng đăng ký"),
    openingDate: z.string().min(1, "Vui lòng chọn ngày khai giảng"),
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc khoá"),
  })
  .refine((v) => v.minEnrollment <= v.capacity, {
    message: "Số lượng tối thiểu không được lớn hơn sức chứa",
    path: ["minEnrollment"],
  })
  .refine((v) => v.startTime < v.endTime, {
    message: "Giờ bắt đầu phải trước giờ kết thúc",
    path: ["endTime"],
  })
  .refine((v) => v.registrationOpensAt < v.registrationClosesAt, {
    message: "Ngày mở đăng ký phải trước ngày đóng đăng ký",
    path: ["registrationClosesAt"],
  })
  .refine((v) => v.registrationClosesAt <= v.openingDate, {
    message: "Ngày khai giảng phải sau hoặc bằng ngày đóng đăng ký",
    path: ["openingDate"],
  })
  .refine((v) => v.openingDate < v.endDate, {
    message: "Ngày kết thúc khoá phải sau ngày khai giảng",
    path: ["endDate"],
  })

export type CourseFormValues = z.infer<typeof courseSchema>
