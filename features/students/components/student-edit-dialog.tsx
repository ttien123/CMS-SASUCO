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
import { STUDENT_STATUS_LABELS, type Student } from "@/lib/mock/students"
import { findClassByStudent } from "@/lib/relations"

import { studentSchema, type StudentFormValues } from "../schema"

interface StudentEditDialogProps {
  student: Student | null
  classes: Class[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: StudentFormValues) => void
}

export function StudentEditDialog({
  student,
  classes,
  open,
  onOpenChange,
  onSubmit,
}: StudentEditDialogProps) {
  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: { name: "", email: "", phone: "", status: "active" },
  })

  useEffect(() => {
    if (student) {
      form.reset({
        name: student.name,
        email: student.email,
        phone: student.phone,
        status: student.status,
      })
    }
  }, [student, form])

  if (!student) return null

  const assignedClass = findClassByStudent(classes, student.id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sửa hồ sơ học viên</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="student-name">Họ tên</Label>
            <Input id="student-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="student-email">Email</Label>
            <Input
              id="student-email"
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
            <Label htmlFor="student-phone">Số điện thoại</Label>
            <Input id="student-phone" {...form.register("phone")} />
            {form.formState.errors.phone && (
              <p className="text-sm text-destructive">
                {form.formState.errors.phone.message}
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
                  items={STUDENT_STATUS_LABELS}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">
                      {STUDENT_STATUS_LABELS.active}
                    </SelectItem>
                    <SelectItem value="on_leave">
                      {STUDENT_STATUS_LABELS.on_leave}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
            <p className="font-medium text-foreground">Lớp hiện tại</p>
            <p className="text-muted-foreground">
              {assignedClass ? assignedClass.name : "Chưa được gán lớp nào."}
            </p>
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
