"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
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
import {
  INSTRUCTOR_STATUS_LABELS,
  type Instructor,
} from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import type { Student } from "@/lib/mock/students"
import { findClassByInstructor } from "@/lib/relations"

import { instructorSchema, type InstructorFormValues } from "../schema"

interface InstructorEditDialogProps {
  instructor: Instructor | null
  classes: Class[]
  rooms: Room[]
  students: Student[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: InstructorFormValues) => void
}

export function InstructorEditDialog({
  instructor,
  classes,
  rooms,
  students,
  open,
  onOpenChange,
  onSubmit,
}: InstructorEditDialogProps) {
  const form = useForm<InstructorFormValues>({
    resolver: zodResolver(instructorSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      specialty: "",
      status: "active",
    },
  })

  useEffect(() => {
    if (instructor) {
      form.reset({
        name: instructor.name,
        email: instructor.email,
        phone: instructor.phone,
        specialty: instructor.specialty,
        status: instructor.status,
      })
    }
  }, [instructor, form])

  if (!instructor) return null

  const assignedClass = findClassByInstructor(classes, instructor.id)
  const room = assignedClass
    ? (rooms.find((r) => r.id === assignedClass.roomId) ?? null)
    : null
  const classStudents = assignedClass
    ? students.filter((student) =>
        assignedClass.studentIds.includes(student.id)
      )
    : []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sửa hồ sơ giảng viên</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instructor-name">Họ tên</Label>
            <Input id="instructor-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instructor-email">Email</Label>
            <Input
              id="instructor-email"
              type="email"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instructor-phone">Số điện thoại</Label>
            <Input id="instructor-phone" {...form.register("phone")} />
            {form.formState.errors.phone && (
              <p className="text-sm text-destructive">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instructor-specialty">Chuyên môn</Label>
            <Input id="instructor-specialty" {...form.register("specialty")} />
            {form.formState.errors.specialty && (
              <p className="text-sm text-destructive">
                {form.formState.errors.specialty.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Trạng thái</Label>
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <Select
                  items={INSTRUCTOR_STATUS_LABELS}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      {INSTRUCTOR_STATUS_LABELS.active}
                    </SelectItem>
                    <SelectItem value="on_leave">
                      {INSTRUCTOR_STATUS_LABELS.on_leave}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
            <p className="font-medium text-foreground">Lớp đang dạy</p>
            {assignedClass ? (
              <>
                <p className="text-muted-foreground">
                  {assignedClass.name} · Phòng {room?.code ?? "chưa gán"}
                </p>
                <p className="text-muted-foreground">
                  Học viên ({classStudents.length}):{" "}
                  {classStudents.length > 0
                    ? classStudents.map((student) => student.name).join(", ")
                    : "chưa có học viên"}
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">Chưa được gán lớp nào.</p>
            )}
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              Huỷ
            </DialogClose>
            <Button type="submit">Lưu thay đổi</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
