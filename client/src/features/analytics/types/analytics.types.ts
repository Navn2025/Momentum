export type AnalyticsPeriod = "weekly" | "monthly" | "yearly"

export interface CategoryCount {
  category: string
  count: number
}

export interface DailyPoint {
  date: string
  tasks_completed: number
  focus_minutes: number
}

export interface AnalyticsOverview {
  period: AnalyticsPeriod
  task_completion_rate: number
  habit_completion_rate: number
  focus_hours: number
  goal_progress_average: number
  productivity_score: number
  category_distribution: CategoryCount[]
  daily_series: DailyPoint[]
}
