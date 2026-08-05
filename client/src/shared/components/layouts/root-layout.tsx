import { LogOut, Settings } from "lucide-react"
import { Link, Outlet } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/context/auth-context"
import { NotificationBell } from "@/features/notifications/components/notification-bell"
import { ThemeToggle } from "@/shared/components/theme-toggle"

export function RootLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-6">
          <span className="font-semibold tracking-tight">FlowTrack AI</span>
          <nav className="flex items-center gap-4 overflow-x-auto text-sm whitespace-nowrap text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link to="/tasks" className="hover:text-foreground">
              Tasks
            </Link>
            <Link to="/habits" className="hover:text-foreground">
              Habits
            </Link>
            <Link to="/goals" className="hover:text-foreground">
              Goals
            </Link>
            <Link to="/journal" className="hover:text-foreground">
              Journal
            </Link>
            <Link to="/calendar" className="hover:text-foreground">
              Calendar
            </Link>
            <Link to="/pomodoro" className="hover:text-foreground">
              Pomodoro
            </Link>
            <Link to="/analytics" className="hover:text-foreground">
              Analytics
            </Link>
            <Link to="/achievements" className="hover:text-foreground">
              Achievements
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {user && <span className="text-sm text-muted-foreground">{user.full_name}</span>}
          <NotificationBell />
          <Button variant="ghost" size="icon" aria-label="Settings" asChild>
            <Link to="/settings">
              <Settings className="size-4" />
            </Link>
          </Button>
          <ThemeToggle />
          <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => void logout()}>
            <LogOut className="size-4" />
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
