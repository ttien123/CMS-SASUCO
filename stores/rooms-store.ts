import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_ROOMS, type Room } from "@/lib/mock/rooms"

interface RoomsState {
  rooms: Room[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  update: (id: string, patch: Partial<Omit<Room, "id">>) => void
  remove: (id: string) => void
}

export const useRoomsStore = create<RoomsState>()(
  persist(
    (set) => ({
      rooms: MOCK_ROOMS,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      update: (id, patch) =>
        set((state) => ({
          rooms: state.rooms.map((room) =>
            room.id === id ? { ...room, ...patch } : room
          ),
        })),
      remove: (id) =>
        set((state) => ({
          rooms: state.rooms.filter((room) => room.id !== id),
        })),
    }),
    {
      name: "cms-rooms-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ rooms: state.rooms }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
