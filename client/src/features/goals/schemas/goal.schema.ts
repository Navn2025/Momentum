import { z } from "zod"

export const goalFormSchema = z.object({
  title: z.string().min(1, "Title is required.").max(255, "Title is too long."),
  description: z.string().max(2000, "Description is too long."),
  category: z.string().max(100, "Category is too long."),
  goal_type: z.enum(["long_term", "short_term"]),
  target_date: z.string(),
})

export type GoalFormValues = z.infer<typeof goalFormSchema>
