import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { getApiErrorMessage } from "@/shared/lib/api-error"

import { useCreateGoal, useUpdateGoal } from "../hooks/use-goal-mutations"
import { goalFormSchema, type GoalFormValues } from "../schemas/goal.schema"
import type { Goal } from "../types/goal.types"

interface GoalFormDialogProps {
  goal?: Goal
  open: boolean
  onOpenChange: (open: boolean) => void
}

const GOAL_TYPE_LABELS = { long_term: "Long-term", short_term: "Short-term" } as const

function buildDefaults(goal?: Goal): GoalFormValues {
  return {
    title: goal?.title ?? "",
    description: goal?.description ?? "",
    category: goal?.category ?? "",
    goal_type: goal?.goal_type ?? "short_term",
    target_date: goal?.target_date ?? "",
  }
}

export function GoalFormDialog({ goal, open, onOpenChange }: GoalFormDialogProps) {
  const isEditing = goal !== undefined
  const [serverError, setServerError] = useState<string | null>(null)
  const createGoal = useCreateGoal()
  const updateGoal = useUpdateGoal()

  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: buildDefaults(goal),
  })

  useEffect(() => {
    if (open) {
      form.reset(buildDefaults(goal))
      setServerError(null)
    }
  }, [open, goal, form])

  const onSubmit = async (values: GoalFormValues) => {
    setServerError(null)
    const payload = {
      title: values.title,
      description: values.description || null,
      category: values.category || null,
      goal_type: values.goal_type,
      target_date: values.target_date || null,
    }
    try {
      if (isEditing) {
        await updateGoal.mutateAsync({ id: goal.id, payload })
      } else {
        await createGoal.mutateAsync(payload)
      }
      onOpenChange(false)
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not save this goal."))
    }
  }

  const isSubmitting = createGoal.isPending || updateGoal.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit goal" : "New goal"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this goal." : "Set something you're working toward."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Launch v1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="Optional detail…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="goal_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(GOAL_TYPE_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="target_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Career" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {serverError && <p className="text-sm text-destructive">{serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create goal"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
