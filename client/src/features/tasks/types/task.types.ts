export type TaskStatus = "todo" | "in_progress" | "done" | "archived"
export type TaskPriority = "low" | "medium" | "high" | "urgent"
export type RecurrenceRule = "none" | "daily" | "weekly" | "monthly"

export interface TaskLabel {
  id: string
  name: string
  color: string
}

export interface SubTask {
  id: string
  title: string
  is_completed: boolean
  position: number
}

export interface TaskAttachment {
  id: string
  file_name: string
  file_url: string
  file_size: number
  content_type: string
  created_at: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  notes: string | null
  category: string | null
  status: TaskStatus
  priority: TaskPriority
  estimated_minutes: number | null
  actual_minutes: number | null
  deadline: string | null
  completed_at: string | null
  recurrence_rule: RecurrenceRule
  position: number
  created_at: string
  updated_at: string
  subtasks: SubTask[]
  labels: TaskLabel[]
  attachments: TaskAttachment[]
}

export interface TaskListResponse {
  items: Task[]
  total: number
  page: number
  page_size: number
}

export interface TaskFilters {
  status?: TaskStatus
  priority?: TaskPriority
  category?: string
  label_id?: string
  search?: string
  sort_by?: string
  sort_dir?: "asc" | "desc"
  page?: number
  page_size?: number
}

export interface CreateTaskPayload {
  title: string
  description?: string | null
  notes?: string | null
  category?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  estimated_minutes?: number | null
  deadline?: string | null
  recurrence_rule?: RecurrenceRule
  label_ids?: string[]
}

export interface UpdateTaskPayload {
  title?: string
  description?: string | null
  notes?: string | null
  category?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  estimated_minutes?: number | null
  actual_minutes?: number | null
  deadline?: string | null
  recurrence_rule?: RecurrenceRule
  position?: number
  label_ids?: string[]
}

export interface CreateLabelPayload {
  name: string
  color?: string
}
