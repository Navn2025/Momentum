import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"

import {
  useAddMilestone,
  useDeleteGoal,
  useDeleteMilestone,
  useUpdateMilestone,
} from "../hooks/use-goal-mutations"
import type { Goal } from "../types/goal.types"
import { GoalFormDialog } from "./goal-form-dialog"

const STATUS_BADGE: Record<Goal["status"], string> = {
  active: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  abandoned: "bg-muted text-muted-foreground",
}

const GOAL_TYPE_LABELS = { long_term: "Long-term", short_term: "Short-term" } as const

function formatDate(iso: string | null): string | null {
  if (!iso) return null
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
}

export function GoalCard({ goal }: { goal: Goal }) {
  const [editOpen, setEditOpen] = useState(false)
  const [newMilestone, setNewMilestone] = useState("")
  const deleteGoal = useDeleteGoal()
  const addMilestone = useAddMilestone()
  const updateMilestone = useUpdateMilestone()
  const deleteMilestone = useDeleteMilestone()

  const handleDelete = () => {
    if (window.confirm(`Delete "${goal.title}"?`)) {
      deleteGoal.mutate(goal.id)
    }
  }

  const handleAddMilestone = () => {
    const title = newMilestone.trim()
    if (!title) return
    addMilestone.mutate({ goalId: goal.id, title })
    setNewMilestone("")
  }

  const targetDate = formatDate(goal.target_date)

  return (
    <>
      <Card className="gap-3 py-4">
        <CardContent className="space-y-3 px-4">
          <div className="flex items-start justify-between gap-2">
            <button type="button" onClick={() => setEditOpen(true)} className="text-left text-sm font-medium hover:underline">
              {goal.title}
            </button>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="icon-xs" aria-label="Edit goal" onClick={() => setEditOpen(true)}>
                <Pencil className="size-3.5" />
              </Button>
              <Button variant="ghost" size="icon-xs" aria-label="Delete goal" onClick={handleDelete}>
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className={STATUS_BADGE[goal.status]}>{goal.status}</Badge>
            <Badge variant="outline">{GOAL_TYPE_LABELS[goal.goal_type]}</Badge>
            {goal.category && <Badge variant="outline">{goal.category}</Badge>}
          </div>

          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${goal.progress_percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{goal.progress_percent}% complete</span>
              {targetDate && <span>Due {targetDate}</span>}
            </div>
          </div>

          {goal.milestones.length > 0 && (
            <ul className="space-y-1.5">
              {goal.milestones.map((milestone) => (
                <li key={milestone.id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={milestone.is_completed}
                    onCheckedChange={(checked) =>
                      updateMilestone.mutate({
                        goalId: goal.id,
                        milestoneId: milestone.id,
                        payload: { is_completed: checked === true },
                      })
                    }
                  />
                  <span className={milestone.is_completed ? "flex-1 text-muted-foreground line-through" : "flex-1"}>
                    {milestone.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Delete milestone"
                    onClick={() => deleteMilestone.mutate({ goalId: goal.id, milestoneId: milestone.id })}
                  >
                    <Trash2 className="size-3" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex gap-2">
            <Input
              placeholder="Add a milestone…"
              value={newMilestone}
              onChange={(e) => setNewMilestone(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddMilestone()
                }
              }}
              className="h-7 text-xs"
            />
            <Button variant="outline" size="icon-sm" aria-label="Add milestone" onClick={handleAddMilestone}>
              <Plus className="size-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <GoalFormDialog goal={goal} open={editOpen} onOpenChange={setEditOpen} />
    </>
  )
}
