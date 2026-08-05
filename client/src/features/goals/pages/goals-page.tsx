import { useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { GoalCard } from "../components/goal-card"
import { GoalFormDialog } from "../components/goal-form-dialog"
import { useGoals } from "../hooks/use-goals"
import type { GoalStatus } from "../types/goal.types"

export function GoalsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<GoalStatus | "all">("active")
  const { data: goals = [], isLoading, isError } = useGoals(statusFilter === "all" ? undefined : statusFilter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Goals</h1>
          <p className="text-muted-foreground">What you're working toward.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" data-icon="inline-start" />
          New goal
        </Button>
      </div>

      <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as GoalStatus | "all")}>
        <SelectTrigger className="w-auto">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All goals</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="abandoned">Abandoned</SelectItem>
        </SelectContent>
      </Select>

      {isLoading && <p className="text-sm text-muted-foreground">Loading goals…</p>}
      {isError && <p className="text-sm text-destructive">Could not load goals.</p>}

      {!isLoading && !isError && goals.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No goals here yet.
        </div>
      )}

      {!isLoading && !isError && goals.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      <GoalFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
