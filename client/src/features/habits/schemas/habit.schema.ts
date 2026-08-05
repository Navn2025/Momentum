import { z } from "zod"

export const habitFormSchema = z.object({
  title: z.string().min(1, "Title is required.").max(255, "Title is too long."),
  description: z.string().max(2000, "Description is too long."),
  category: z.string().max(100, "Category is too long."),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a valid color."),
  frequency: z.enum(["daily", "weekly", "monthly"]),
  target_per_period: z.coerce.number().int().min(1, "Must be at least 1."),
})

export type HabitFormValues = z.infer<typeof habitFormSchema>
