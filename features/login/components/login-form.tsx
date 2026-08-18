"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/stores/auth-store"

import { loginSchema, type LoginFormValues } from "../schema"

export function LoginForm() {
  const router = useRouter()
  const login = useAuthStore((state) => state.login)
  const [authError, setAuthError] = useState<string | null>(null)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginFormValues) {
    setAuthError(null)
    await new Promise((resolve) => setTimeout(resolve, 300))

    if (login(values.email, values.password)) {
      router.push("/dashboard")
      return
    }
    setAuthError("Sai email hoặc mật khẩu.")
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="admin@cms.vn"
          suppressHydrationWarning
          {...form.register("email")}
        />
        {form.formState.errors.email && (
          <p className="text-sm text-destructive">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          suppressHydrationWarning
          {...form.register("password")}
        />
        {form.formState.errors.password && (
          <p className="text-sm text-destructive">
            {form.formState.errors.password.message}
          </p>
        )}
      </div>

      {authError && <p className="text-sm text-destructive">{authError}</p>}

      <Button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="mt-2 w-full"
      >
        {form.formState.isSubmitting && (
          <Loader2 className="size-4 animate-spin" />
        )}
        Đăng nhập
      </Button>
    </form>
  )
}
