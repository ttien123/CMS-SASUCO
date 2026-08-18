"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"

const NAV_ITEMS = [
  { href: "/dashboard/giang-vien", label: "Giảng viên" },
  { href: "/dashboard/hoc-vien", label: "Học viên" },
  { href: "/dashboard/phong-hoc", label: "Phòng học" },
  { href: "/dashboard/lop-hoc", label: "Lớp học" },
  { href: "/dashboard/khoa-hoc", label: "Khoá học" },
]

export function DashboardNav() {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const hasHydrated = useAuthStore((state) => state.hasHydrated)
  const logout = useAuthStore((state) => state.logout)

  if (!hasHydrated || !user) return null

  function handleLogout() {
    logout()
    router.push("/login")
  }

  if (user.role !== "admin") {
    return (
      <nav className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <span className="text-sm font-semibold text-foreground">CMS</span>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="size-4" />
            Đăng xuất
          </Button>
        </div>
      </nav>
    )
  }

  return (
    <nav className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  isActive && "bg-muted text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="size-4" />
          Đăng xuất
        </Button>
      </div>
    </nav>
  )
}
