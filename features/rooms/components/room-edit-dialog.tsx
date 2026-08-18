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
import { ROOM_STATUS_LABELS, type Room } from "@/lib/mock/rooms"
import { findClassByRoom } from "@/lib/relations"

import { roomSchema, type RoomFormValues } from "../schema"

interface RoomEditDialogProps {
  room: Room | null
  classes: Class[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: RoomFormValues) => void
}

export function RoomEditDialog({
  room,
  classes,
  open,
  onOpenChange,
  onSubmit,
}: RoomEditDialogProps) {
  const form = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: { code: "", capacity: 20, floor: "", status: "in_use" },
  })

  useEffect(() => {
    if (room) {
      form.reset({
        code: room.code,
        capacity: room.capacity,
        floor: room.floor,
        status: room.status,
      })
    }
  }, [room, form])

  if (!room) return null

  const assignedClass = findClassByRoom(classes, room.id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sửa phòng học</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="room-code">Mã phòng</Label>
            <Input id="room-code" {...form.register("code")} />
            {form.formState.errors.code && (
              <p className="text-sm text-destructive">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="room-floor">Tầng</Label>
            <Input id="room-floor" {...form.register("floor")} />
            {form.formState.errors.floor && (
              <p className="text-sm text-destructive">
                {form.formState.errors.floor.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="room-capacity">Sức chứa</Label>
            <Input
              id="room-capacity"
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
            <Label>Trạng thái</Label>
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <Select
                  items={ROOM_STATUS_LABELS}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_use">
                      {ROOM_STATUS_LABELS.in_use}
                    </SelectItem>
                    <SelectItem value="maintenance">
                      {ROOM_STATUS_LABELS.maintenance}
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3 text-sm">
            <p className="font-medium text-foreground">
              Lớp đang dùng phòng này
            </p>
            <p className="text-muted-foreground">
              {assignedClass
                ? assignedClass.name
                : "Chưa được gán cho lớp nào."}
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
