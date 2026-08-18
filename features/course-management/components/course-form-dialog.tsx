"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Class } from "@/lib/mock/classes"
import { DAY_LABELS, type Course, type CourseSchedule } from "@/lib/mock/courses"
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"

import { courseSchema, type CourseFormValues } from "../schema"

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7] as const

function toDateInputValue(iso: string) {
  return iso.slice(0, 10)
}

function toIsoStart(date: string) {
  return `${date}T00:00:00`
}

const EMPTY_VALUES: CourseFormValues = {
  name: "",
  description: "",
  instructorId: "",
  roomId: "",
  capacity: 20,
  minEnrollment: 5,
  scheduleDays: [],
  startTime: "18:00",
  endTime: "20:00",
  registrationOpensAt: "",
  registrationClosesAt: "",
  openingDate: "",
  endDate: "",
}

function courseToFormValues(course: Course, cls: Class | null): CourseFormValues {
  return {
    name: course.name,
    description: course.description,
    instructorId: cls?.instructorId ?? "",
    roomId: cls?.roomId ?? "",
    capacity: course.capacity,
    minEnrollment: course.minEnrollment,
    scheduleDays: course.schedule.map((s) => s.dayOfWeek),
    startTime: course.schedule[0]?.startTime ?? "18:00",
    endTime: course.schedule[0]?.endTime ?? "20:00",
    registrationOpensAt: toDateInputValue(course.registrationOpensAt),
    registrationClosesAt: toDateInputValue(course.registrationClosesAt),
    openingDate: toDateInputValue(course.openingDate),
    endDate: toDateInputValue(course.endDate),
  }
}

export interface CourseFormSubmitValues {
  name: string
  description: string
  instructorId: string
  roomId: string
  capacity: number
  minEnrollment: number
  schedule: CourseSchedule[]
  registrationOpensAt: string
  registrationClosesAt: string
  openingDate: string
  endDate: string
}

interface CourseFormDialogProps {
  mode: "create" | "edit"
  course: Course | null
  cls: Class | null
  instructors: Instructor[]
  rooms: Room[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: CourseFormSubmitValues) => void
}

export function CourseFormDialog({
  mode,
  course,
  cls,
  instructors,
  rooms,
  open,
  onOpenChange,
  onSubmit,
}: CourseFormDialogProps) {
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: EMPTY_VALUES,
  })

  useEffect(() => {
    if (!open) return
    form.reset(course ? courseToFormValues(course, cls) : EMPTY_VALUES)
  }, [open, course, cls, form])

  if (mode === "edit" && !course) return null

  function handleSubmit(values: CourseFormValues) {
    const schedule: CourseSchedule[] = [...values.scheduleDays]
      .sort((a, b) => a - b)
      .map((dayOfWeek) => ({
        dayOfWeek: dayOfWeek as CourseSchedule["dayOfWeek"],
        startTime: values.startTime,
        endTime: values.endTime,
      }))

    onSubmit({
      name: values.name,
      description: values.description,
      instructorId: values.instructorId,
      roomId: values.roomId,
      capacity: values.capacity,
      minEnrollment: values.minEnrollment,
      schedule,
      registrationOpensAt: toIsoStart(values.registrationOpensAt),
      registrationClosesAt: toIsoStart(values.registrationClosesAt),
      openingDate: toIsoStart(values.openingDate),
      endDate: toIsoStart(values.endDate),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Tạo khoá học" : "Sửa khoá học"}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="course-name">Tên khoá học</Label>
            <Input id="course-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="course-description">Mô tả</Label>
            <Input id="course-description" {...form.register("description")} />
            {form.formState.errors.description && (
              <p className="text-sm text-destructive">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Giảng viên</Label>
              <Controller
                control={form.control}
                name="instructorId"
                render={({ field }) => (
                  <Select
                    items={Object.fromEntries(
                      instructors.map((i) => [i.id, i.name])
                    )}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Chọn giảng viên" />
                    </SelectTrigger>
                    <SelectContent>
                      {instructors.map((instructor) => (
                        <SelectItem key={instructor.id} value={instructor.id}>
                          {instructor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.instructorId && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.instructorId.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Phòng học</Label>
              <Controller
                control={form.control}
                name="roomId"
                render={({ field }) => (
                  <Select
                    items={Object.fromEntries(
                      rooms.map((r) => [r.id, `${r.code} · ${r.floor}`])
                    )}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Chọn phòng học" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map((room) => (
                        <SelectItem key={room.id} value={room.id}>
                          {room.code} · {room.floor}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.roomId && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.roomId.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-capacity">Sức chứa tối đa</Label>
              <Input
                id="course-capacity"
                type="number"
                min={1}
                {...form.register("capacity", { valueAsNumber: true })}
              />
              {form.formState.errors.capacity && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.capacity.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-min-enrollment">
                Số lượng đăng ký tối thiểu
              </Label>
              <Input
                id="course-min-enrollment"
                type="number"
                min={1}
                {...form.register("minEnrollment", { valueAsNumber: true })}
              />
              {form.formState.errors.minEnrollment && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.minEnrollment.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Lịch học trong tuần</Label>
            <Controller
              control={form.control}
              name="scheduleDays"
              render={({ field }) => (
                <div className="flex flex-wrap gap-3 rounded-lg border p-2">
                  {ALL_DAYS.map((day) => {
                    const checked = field.value.includes(day)
                    return (
                      <label
                        key={day}
                        className="flex items-center gap-1.5 text-sm"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(value) => {
                            const isChecked = value === true
                            field.onChange(
                              isChecked
                                ? [...field.value, day]
                                : field.value.filter((d) => d !== day)
                            )
                          }}
                        />
                        {DAY_LABELS[day]}
                      </label>
                    )
                  })}
                </div>
              )}
            />
            {form.formState.errors.scheduleDays && (
              <p className="text-sm text-destructive">
                {form.formState.errors.scheduleDays.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-start-time">Giờ bắt đầu</Label>
              <Input
                id="course-start-time"
                type="time"
                {...form.register("startTime")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-end-time">Giờ kết thúc</Label>
              <Input
                id="course-end-time"
                type="time"
                {...form.register("endTime")}
              />
              {form.formState.errors.endTime && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.endTime.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-reg-opens">Mở đăng ký</Label>
              <Input
                id="course-reg-opens"
                type="date"
                {...form.register("registrationOpensAt")}
              />
              {form.formState.errors.registrationOpensAt && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.registrationOpensAt.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-reg-closes">Đóng đăng ký</Label>
              <Input
                id="course-reg-closes"
                type="date"
                {...form.register("registrationClosesAt")}
              />
              {form.formState.errors.registrationClosesAt && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.registrationClosesAt.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-opening-date">Ngày khai giảng</Label>
              <Input
                id="course-opening-date"
                type="date"
                {...form.register("openingDate")}
              />
              {form.formState.errors.openingDate && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.openingDate.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="course-end-date">Ngày kết thúc khoá</Label>
              <Input
                id="course-end-date"
                type="date"
                {...form.register("endDate")}
              />
              {form.formState.errors.endDate && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Huỷ
            </DialogClose>
            <Button type="submit">
              {mode === "create" ? "Tạo khoá học" : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
