export type NotificationType =
  | "task_reminder"
  | "deadline_reminder"
  | "habit_reminder"
  | "goal_reminder"
  | "pomodoro_reminder"
  | "weekly_summary"
  | "achievement"

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  link: string | null
  is_read: boolean
  created_at: string
}

export interface NotificationListResponse {
  items: Notification[]
  unread_count: number
}
