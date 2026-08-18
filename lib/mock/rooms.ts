export type RoomStatus = "in_use" | "maintenance"

export const ROOM_STATUS_LABELS: Record<RoomStatus, string> = {
  in_use: "Đang sử dụng",
  maintenance: "Bảo trì",
}

export interface Room {
  id: string
  code: string
  capacity: number
  floor: string
  status: RoomStatus
}

const ROOM_COUNT = 18

export const MOCK_ROOMS: Room[] = Array.from({ length: ROOM_COUNT }, (_, i) => {
  const index = i + 1
  const floorNumber = Math.floor(i / 6) + 1
  const roomOnFloor = (i % 6) + 1
  return {
    id: `ph-${String(index).padStart(3, "0")}`,
    code: `P.${floorNumber}${String(roomOnFloor).padStart(2, "0")}`,
    capacity: 20 + ((index * 3) % 6) * 5,
    floor: `Tầng ${floorNumber}`,
    status: index % 8 === 0 ? "maintenance" : "in_use",
  }
})
