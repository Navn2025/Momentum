export type SessionType = "focus" | "short_break" | "long_break"
export type StatsPeriod = "daily" | "weekly" | "monthly"

export interface PomodoroSession {
  id: string
  task_id: string | null
  session_type: SessionType
  planned_minutes: number
  actual_minutes: number | null
  started_at: string
  completed_at: string | null
  is_completed: boolean
}

export interface PomodoroStats {
  period: StatsPeriod
  focus_sessions_completed: number
  focus_minutes: number
  break_minutes: number
}
