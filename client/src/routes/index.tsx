import { createBrowserRouter } from "react-router-dom"

import { AchievementsPage } from "@/features/achievements/pages/achievements-page"
import { AnalyticsPage } from "@/features/analytics/pages/analytics-page"
import { ProtectedRoute } from "@/features/auth/components/protected-route"
import { ForgotPasswordPage } from "@/features/auth/pages/forgot-password-page"
import { LoginPage } from "@/features/auth/pages/login-page"
import { RegisterPage } from "@/features/auth/pages/register-page"
import { ResetPasswordPage } from "@/features/auth/pages/reset-password-page"
import { SettingsPage } from "@/features/auth/pages/settings-page"
import { CalendarPage } from "@/features/calendar/pages/calendar-page"
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page"
import { GoalsPage } from "@/features/goals/pages/goals-page"
import { HabitsPage } from "@/features/habits/pages/habits-page"
import { JournalPage } from "@/features/journal/pages/journal-page"
import { PomodoroPage } from "@/features/pomodoro/pages/pomodoro-page"
import { TasksPage } from "@/features/tasks/pages/tasks-page"
import { RootLayout } from "@/shared/components/layouts/root-layout"

import { NotFoundPage } from "./not-found"

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <RootLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "tasks", element: <TasksPage /> },
          { path: "habits", element: <HabitsPage /> },
          { path: "goals", element: <GoalsPage /> },
          { path: "journal", element: <JournalPage /> },
          { path: "calendar", element: <CalendarPage /> },
          { path: "pomodoro", element: <PomodoroPage /> },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "achievements", element: <AchievementsPage /> },
          { path: "settings", element: <SettingsPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
