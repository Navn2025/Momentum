export type GoalType = "long_term" | "short_term"
export type GoalStatus = "active" | "completed" | "abandoned"

export interface GoalMilestone {
  id: string
  title: string
  target_date: string | null
  is_completed: boolean
  completed_at: string | null
  position: number
}

export interface Goal {
  id: string
  title: string
  description: string | null
  category: string | null
  goal_type: GoalType
  status: GoalStatus
  start_date: string
  target_date: string | null
  progress_percent: number
  completed_at: string | null
  created_at: string
  milestones: GoalMilestone[]
}

export interface CreateGoalPayload {
  title: string
  description?: string | null
  category?: string | null
  goal_type?: GoalType
  start_date?: string | null
  target_date?: string | null
}

export interface UpdateGoalPayload {
  title?: string
  description?: string | null
  category?: string | null
  goal_type?: GoalType
  status?: GoalStatus
  start_date?: string
  target_date?: string | null
  manual_progress_percent?: number
}
