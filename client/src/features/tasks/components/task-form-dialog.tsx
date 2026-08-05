import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { getApiErrorMessage } from "@/shared/lib/api-error"

import { PRIORITY_LABELS, RECURRENCE_LABELS, STATUS_LABELS } from "../constants/task-constants"
import { useCreateTaskLabel, useTaskLabels } from "../hooks/use-task-labels"
import { useCreateTask, useUpdateTask } from "../hooks/use-task-mutations"
import { datetimeLocalToIso, isoToDatetimeLocal } from "../lib/datetime"
import { taskFormSchema, type TaskFormValues } from "../schemas/task.schema"
import type { Task } from "../types/task.types"

interface TaskFormDialogProps {
  task?: Task
  open: boolean
  onOpenChange: (open: boolean) => void
}

function buildDefaults(task?: Task): TaskFormValues {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    category: task?.category ?? "",
    status: task?.status ?? "todo",
    priority: task?.priority ?? "medium",
    estimated_minutes: task?.estimated_minutes != null ? String(task.estimated_minutes) : "",
    deadline: isoToDatetimeLocal(task?.deadline ?? null),
    recurrence_rule: task?.recurrence_rule ?? "none",
  }
}

export function TaskFormDialog({ task, open, onOpenChange }: TaskFormDialogProps) {
  const isEditing = task !== undefined
  const { data: labels = [] } = useTaskLabels()
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([])
  const [newLabelName, setNewLabelName] = useState("")
  const [serverError, setServerError] = useState<string | null>(null)

  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const createLabel = useCreateTaskLabel()

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: buildDefaults(task),
  })

  useEffect(() => {
    if (open) {
      form.reset(buildDefaults(task))
      setSelectedLabelIds(task?.labels.map((label) => label.id) ?? [])
      setNewLabelName("")
      setServerError(null)
    }
  }, [open, task, form])

  const toggleLabel = (labelId: string) => {
    setSelectedLabelIds((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]
    )
  }

  const handleCreateLabel = async () => {
    const name = newLabelName.trim()
    if (!name) return
    try {
      const label = await createLabel.mutateAsync({ name })
      setSelectedLabelIds((prev) => [...prev, label.id])
      setNewLabelName("")
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not create that label."))
    }
  }

  const onSubmit = async (values: TaskFormValues) => {
    setServerError(null)
    const payload = {
      title: values.title,
      description: values.description || null,
      category: values.category || null,
      status: values.status,
      priority: values.priority,
      estimated_minutes: values.estimated_minutes ? Number(values.estimated_minutes) : null,
      deadline: datetimeLocalToIso(values.deadline),
      recurrence_rule: values.recurrence_rule,
      label_ids: selectedLabelIds,
    }

    try {
      if (isEditing) {
        await updateTask.mutateAsync({ id: task.id, payload })
      } else {
        await createTask.mutateAsync(payload)
      }
      onOpenChange(false)
    } catch (error) {
      setServerError(getApiErrorMessage(error, "Could not save this task."))
    }
  }

  const isSubmitting = createTask.isPending || updateTask.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the details of this task." : "Add a new task to your list."}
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
                    <Input placeholder="What needs to be done?" {...field} />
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
                    <Textarea rows={3} placeholder="Add more detail…" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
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
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Engineering" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estimated_minutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated (min)</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} inputMode="numeric" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Deadline</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recurrence_rule"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Repeat</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(RECURRENCE_LABELS).map(([value, label]) => (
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
            </div>

            <div className="space-y-2">
              <Label>Labels</Label>
              {labels.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {labels.map((label) => (
                    <label key={label.id} className="flex items-center gap-1.5 text-sm">
                      <Checkbox
                        checked={selectedLabelIds.includes(label.id)}
                        onCheckedChange={() => toggleLabel(label.id)}
                      />
                      <span className="inline-flex items-center gap-1">
                        <span className="size-2 rounded-full" style={{ backgroundColor: label.color }} />
                        {label.name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  placeholder="New label name"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void handleCreateLabel()
                    }
                  }}
                />
                <Button type="button" variant="outline" onClick={() => void handleCreateLabel()}>
                  Add
                </Button>
              </div>
            </div>

            {serverError && <p className="text-sm text-destructive">{serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create task"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
