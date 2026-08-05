import type { Goal } from "@/features/goals/types/goal.types"
import type { Habit } from "@/features/habits/types/habit.types"
import type { PomodoroStats } from "@/features/pomodoro/types/pomodoro.types"
import type { Task } from "@/features/tasks/types/task.types"

export interface UpcomingDeadline {
  id: string
  title: string
  deadline: string
  priority: string
}

export interface DashboardSummary {
  today_tasks: Task[]
  today_habits: Habit[]
  today_goals: Goal[]
  upcoming_deadlines: UpcomingDeadline[]
  pomodoro_today: PomodoroStats
  current_streak: number
  productivity_score: number
}
