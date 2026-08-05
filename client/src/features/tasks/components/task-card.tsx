import { useState } from "react"
import { Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { PRIORITY_BADGE_CLASSES, PRIORITY_LABELS, STATUS_LABELS } from "../constants/task-constants"
import { useDeleteTask, useUpdateTask } from "../hooks/use-task-mutations"
import type { Task, TaskStatus } from "../types/task.types"
import { TaskFormDialog } from "./task-form-dialog"

function formatDeadline(iso: string | null): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function TaskCard({ task }: { task: Task }) {
  const [editOpen, setEditOpen] = useState(false)
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  const completedSubtasks = task.subtasks.filter((s) => s.is_completed).length
  const deadline = formatDeadline(task.deadline)
  const isOverdue = Boolean(task.deadline) && task.status !== "done" && new Date(task.deadline!) < new Date()

  return (
    <>
      <Card className="gap-3 py-4">
        <CardContent className="space-y-2 px-4">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="text-left text-sm font-medium hover:underline"
            >
              {task.title}
            </button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Delete task"
              onClick={() => deleteTask.mutate(task.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className={PRIORITY_BADGE_CLASSES[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
            {task.category && <Badge variant="outline">{task.category}</Badge>}
            {task.labels.map((label) => (
              <Badge key={label.id} variant="outline" style={{ borderColor: label.color, color: label.color }}>
                {label.name}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {task.subtasks.length > 0 && `${completedSubtasks}/${task.subtasks.length} subtasks`}
              {deadline && task.subtasks.length > 0 && " · "}
              {deadline && <span className={isOverdue ? "text-destructive" : undefined}>{deadline}</span>}
            </span>
            <Select
              value={task.status}
              onValueChange={(value) =>
                updateTask.mutate({ id: task.id, payload: { status: value as TaskStatus } })
              }
            >
              <SelectTrigger className="h-6 w-auto gap-1 border-none px-1.5 text-xs shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      <TaskFormDialog task={task} open={editOpen} onOpenChange={setEditOpen} />
    </>
  )
}
