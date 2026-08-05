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

import { useCreateHabit, useUpdateHabit } from "../hooks/use-habit-mutations"
import { habitFormSchema, type HabitFormValues } from "../schemas/habit.schema"
import type { Habit } from "../types/habit.types"

interface HabitFormDialogProps {
  habit?: Habit
  open: boolean
  onOpenChange: (open: boolean) => void
}

const FREQUENCY_LABELS = { daily: "Daily", weekly: "Weekly", monthly: "Monthly" } as const

function buildDefaults(habit?: Habit): HabitFormValues {
  return {
    title: habit?.title ?? "",
    description: habit?.description ?? "",
    category: habit?.category ?? "",
    color: habit?.color ?? "#22c55e",
    frequency: habit?.frequency ?? "daily",
    target_per_period: habit?.target_per_period ?? 1,
  }
}

export function HabitFormDialog({ habit, open, onOpenChange }: HabitFormDialogProps) {
  const isEditing = habit !== undefined
  const [serverError, setServerError] = useState<string | null>(null)
  const createHabit = useCreateHabit()
  const updateHabit = useUpdateHabit()

  const form = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: buildDefaults(habit),
  })

  useEffect(() => {
    if (open) {
      form.reset(buildDefaults(habit))
      setServerError(null)
    }
  }, [open, habit, form])

  const onSubmit = async (values: HabitFormValues) => {
    setServerError(null)
    const payload = {
      title: values.title,
      description: values.description || null,
      category: values.category || null,
      color: values.color,
      frequency: values.frequency,
      target_per_period: values.target_per_period,
    }
    try {
      if (isEditing) {
        await updateHabit.mutateAsync({ id: habit.id, payload })
      } else {
        await createHabit.mutateAsync(payload)
      }
      onOpenChange(false)
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not save this habit."))
    }
  }

  const isSubmitting = createHabit.isPending || updateHabit.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit habit" : "New habit"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update this habit." : "Track something you want to do consistently."}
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
                    <Input placeholder="e.g. Read 20 minutes" {...field} />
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
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(FREQUENCY_LABELS).map(([value, label]) => (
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
                name="target_per_period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Times per period</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} inputMode="numeric" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Health" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <FormControl>
                      <input
                        type="color"
                        {...field}
                        className="h-8 w-full cursor-pointer rounded-lg border border-input bg-transparent p-1"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {serverError && <p className="text-sm text-destructive">{serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create habit"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
