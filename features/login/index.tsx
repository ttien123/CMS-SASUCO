"use client"

import { useEffect } from "react"
import { Lock } from "lucide-react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { useAuthStore } from "@/stores/auth-store"

import { LoginForm } from "./components/login-form"

export function LoginScreen() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)

  useEffect(() => {
    if (hasHydrated && user) router.replace("/dashboard")
  }, [hasHydrated, user, router])

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            CMS
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Đăng nhập hệ thống
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="size-4" />
              Đăng nhập để tiếp tục
            </div>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>

        <div className="mt-4 space-y-0.5 text-center text-xs text-muted-foreground">
          <p>Demo — mật khẩu chung: 123456</p>
          <p>admin@cms.vn · giangvien@cms.vn · hocvien@cms.vn</p>
        </div>
      </div>
    </main>
  )
}
