import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { getApiErrorMessage } from "@/shared/lib/api-error"

import { authApi } from "../api/auth-api"
import { resetPasswordSchema, type ResetPasswordFormValues } from "../schemas/auth.schema"

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  })

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) {
      setServerError("This reset link is missing its token.")
      return
    }
    setServerError(null)
    try {
      await authApi.resetPassword(token, values.password)
      navigate("/login", { replace: true })
    } catch (error) {
      setServerError(getApiErrorMessage(error, "This reset link is invalid or has expired."))
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
        <CardDescription>Your other sessions will be signed out.</CardDescription>
      </CardHeader>
      <CardContent>
        {!token ? (
          <p className="text-sm text-destructive">
            This reset link is missing its token. Request a new one from the{" "}
            <Link to="/forgot-password" className="text-primary underline-offset-4 hover:underline">
              forgot password
            </Link>{" "}
            page.
          </p>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New password</FormLabel>
                    <FormControl>
                      <Input type="password" autoComplete="new-password" placeholder="At least 8 characters" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {serverError && <p className="text-sm text-destructive">{serverError}</p>}
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Resetting…" : "Reset password"}
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  )
}
