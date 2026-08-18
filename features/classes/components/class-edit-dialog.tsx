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
import type { Instructor } from "@/lib/mock/instructors"
import type { Room } from "@/lib/mock/rooms"
import type { Student } from "@/lib/mock/students"

import { classSchema, type ClassFormValues } from "../schema"

interface ClassEditDialogProps {
  cls: Class | null
  instructors: Instructor[]
  rooms: Room[]
  students: Student[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ClassFormValues) => void
}

export function ClassEditDialog({
  cls,
  instructors,
  rooms,
  students,
  open,
  onOpenChange,
  onSubmit,
}: ClassEditDialogProps) {
  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues: { name: "", instructorId: "", roomId: "", studentIds: [] },
  })

  useEffect(() => {
    if (cls) {
      form.reset({
        name: cls.name,
        instructorId: cls.instructorId,
        roomId: cls.roomId,
        studentIds: cls.studentIds,
      })
    }
  }, [cls, form])

  if (!cls) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sửa lớp học</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="class-name">Tên lớp</Label>
            <Input id="class-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Giảng viên</Label>
            <Controller
              control={form.control}
              name="instructorId"
              render={({ field }) => (
                <Select
                  items={Object.fromEntries(
                    instructors.map((instructor) => [
                      instructor.id,
                      instructor.name,
                    ])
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
                    rooms.map((room) => [
                      room.id,
                      `${room.code} · ${room.floor}`,
                    ])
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

          <div className="flex flex-col gap-1.5">
            <Label>Học viên</Label>
            <Controller
              control={form.control}
              name="studentIds"
              render={({ field }) => (
                <div className="flex max-h-48 flex-col gap-0.5 overflow-y-auto rounded-lg border p-2">
                  {students.map((student) => {
                    const checked = field.value.includes(student.id)
                    return (
                      <label
                        key={student.id}
                        className="flex items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-muted"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(value) => {
                            const isChecked = value === true
                            field.onChange(
                              isChecked
                                ? [...field.value, student.id]
                                : field.value.filter((id) => id !== student.id)
                            )
                          }}
                        />
                        {student.name}
                      </label>
                    )
                  })}
                </div>
              )}
            />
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
