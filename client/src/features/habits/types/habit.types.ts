export type HabitFrequency = "daily" | "weekly" | "monthly"

export interface HabitStats {
  current_streak: number
  longest_streak: number
  completion_rate: number
  total_completions: number
}

export interface Habit {
  id: string
  title: string
  description: string | null
  category: string | null
  color: string
  frequency: HabitFrequency
  target_per_period: number
  is_archived: boolean
  created_at: string
  stats: HabitStats
  logged_today: boolean
}

export interface HabitLog {
  id: string
  log_date: string
  count: number
  note: string | null
}

export interface CreateHabitPayload {
  title: string
  description?: string | null
  category?: string | null
  color?: string
  frequency?: HabitFrequency
  target_per_period?: number
}

export interface UpdateHabitPayload {
  title?: string
  description?: string | null
  category?: string | null
  color?: string
  frequency?: HabitFrequency
  target_per_period?: number
  is_archived?: boolean
}

export interface HeatmapEntry {
  date: string
  count: number
}
