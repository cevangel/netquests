"use client"

import type React from "react"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  LayoutDashboard,
  Users,
  Trophy,
  Download,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Flame,
  Target,
  Linkedin,
  Globe,
  LogOut,
  User,
  FileText,
  Mail,
  Github,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useNetQuestsStore } from "@/lib/store"
import { xpForNextLevel } from "@/lib/utils/gamification"
import { cn } from "@/lib/utils"

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, status } = useSession()
  const { weeklyProgress, theme, muted, toggleTheme, toggleMute } = useNetQuestsStore()

  const handleSignOut = async () => {
    // Clear user storage before signing out
    if (typeof window !== "undefined") {
      const { clearUserStorage } = await import("@/lib/store")
      clearUserStorage()
    }
    await signOut({ redirect: false })
    router.push("/login")
    router.refresh()
  }

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark")
    }
  }, [theme])

  const nextLevelXP = xpForNextLevel(weeklyProgress.xp)
  const currentLevelXP = weeklyProgress.level > 1 ? (weeklyProgress.level - 1) ** 2 * 100 : 0
  const xpProgress = ((weeklyProgress.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/connections", label: "Connections", icon: Users },
    { href: "/quests", label: "Quests", icon: Trophy },
    { href: "/huntober", label: "HuntTober", icon: Target },
    { href: "/linkedin-polish", label: "LinkedIn/AngelList Polish", icon: Linkedin },
    { href: "/portfolio-polish", label: "Portfolio Polish", icon: Globe },
    { href: "/resume-polish", label: "Resume Polish", icon: FileText },
    { href: "/cover-letter-polish", label: "Cover Letter Polish", icon: Mail },
    { href: "/github-polish", label: "Github Polish", icon: Github },
    { href: "/export", label: "Export", icon: Download },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="flex h-16 items-center gap-4 px-4 md:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg">N</span>
            </div>
            <span className="hidden sm:inline">NetQuests</span>
          </Link>

          <div className="ml-auto flex items-center gap-2 md:gap-4">
            {/* XP Bar */}
            <div className="hidden md:flex items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Level {weeklyProgress.level}</span>
                <div className="w-32">
                  <Progress value={xpProgress} className="h-2" />
                </div>
                <span className="text-xs text-muted-foreground">
                  {weeklyProgress.xp} / {nextLevelXP} XP
                </span>
              </div>
              {weeklyProgress.streakWeeks > 0 && (
                <div className="flex items-center gap-1 text-accent">
                  <Flame className="h-4 w-4" />
                  <span className="text-sm font-semibold">{weeklyProgress.streakWeeks}</span>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>

            {/* Mute Toggle */}
            <Button variant="ghost" size="icon" onClick={toggleMute} aria-label="Toggle sound">
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </Button>

            {/* User Menu - Always show sign out option if we're on a protected route */}
            {/* Since middleware redirects unauthenticated users, if we're here, we must be logged in */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <User className="h-4 w-4" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {session?.user ? (
                  <>
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{session.user.name || session.user.email}</p>
                      <p className="text-xs text-muted-foreground">{session.user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                  </>
                ) : (
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">User</p>
                    <p className="text-xs text-muted-foreground">Session: {status}</p>
                  </div>
                )}
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile XP Bar */}
        <div className="md:hidden border-t border-border px-4 py-2">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Lvl {weeklyProgress.level}</span>
            <div className="flex-1">
              <Progress value={xpProgress} className="h-2" />
            </div>
            <span className="text-xs text-muted-foreground">{weeklyProgress.xp} XP</span>
            {weeklyProgress.streakWeeks > 0 && (
              <div className="flex items-center gap-1 text-accent">
                <Flame className="h-4 w-4" />
                <span className="text-sm font-semibold">{weeklyProgress.streakWeeks}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r border-border bg-sidebar">
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
