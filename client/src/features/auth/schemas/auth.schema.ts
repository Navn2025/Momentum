import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required.").email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  full_name: z.string().min(1, "Name is required.").max(255, "Name is too long."),
  email: z.string().min(1, "Email is required.").email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
})

export type RegisterFormValues = z.infer<typeof registerSchema>

export const profileSchema = z.object({
  full_name: z.string().min(1, "Name is required.").max(255, "Name is too long."),
  timezone: z.string().min(1, "Timezone is required."),
})

export type ProfileFormValues = z.infer<typeof profileSchema>

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required.").email("Enter a valid email address."),
})

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters."),
})

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
