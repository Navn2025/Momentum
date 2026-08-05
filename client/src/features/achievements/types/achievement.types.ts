export interface Achievement {
  key: string
  title: string
  description: string
  category: "streak" | "tasks" | "focus" | "habit" | "goal"
  unlocked: boolean
  unlocked_at: string | null
}
