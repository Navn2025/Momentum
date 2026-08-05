export type CalendarEventType = "task" | "habit" | "goal_milestone"

export interface CalendarEvent {
  id: string
  type: CalendarEventType
  title: string
  date: string
  color: string | null
  status: string | null
  priority: string | null
}
