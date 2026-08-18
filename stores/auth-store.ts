import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { MOCK_USERS, type UserRole } from "@/lib/mock/users"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  instructorId?: string
}

interface AuthState {
  user: AuthUser | null
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  login: (email: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      login: (email, password) => {
        const matched = MOCK_USERS.find(
          (candidate) =>
            candidate.email.toLowerCase() === email.trim().toLowerCase() &&
            candidate.password === password
        )
        if (!matched) return false

        set({
          user: {
            id: matched.id,
            name: matched.name,
            email: matched.email,
            role: matched.role,
            instructorId: matched.instructorId,
          },
        })
        return true
      },
      logout: () => set({ user: null }),
    }),
    {
      name: "cms-auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
