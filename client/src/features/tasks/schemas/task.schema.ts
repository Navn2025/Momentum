import { z } from "zod"

export const taskFormSchema = z.object({
  title: z.string().min(1, "Title is required.").max(255, "Title is too long."),
  description: z.string().max(5000, "Description is too long."),
  category: z.string().max(100, "Category is too long."),
  status: z.enum(["todo", "in_progress", "done", "archived"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  estimated_minutes: z.string(),
  deadline: z.string(),
  recurrence_rule: z.enum(["none", "daily", "weekly", "monthly"]),
})

export type TaskFormValues = z.infer<typeof taskFormSchema>
