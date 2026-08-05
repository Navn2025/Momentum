import { useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ActivityHeatmap } from "@/shared/components/activity-heatmap"

import { HabitCard } from "../components/habit-card"
import { HabitFormDialog } from "../components/habit-form-dialog"
import { useHabitHeatmap, useHabits } from "../hooks/use-habits"

export function HabitsPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const { data: habits = [], isLoading, isError } = useHabits()
  const { data: heatmapData = [] } = useHabitHeatmap()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Habits</h1>
          <p className="text-muted-foreground">Small things, done consistently.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" data-icon="inline-start" />
          New habit
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Activity</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <ActivityHeatmap data={heatmapData} unitLabel="habit completions" />
        </CardContent>
      </Card>

      {isLoading && <p className="text-sm text-muted-foreground">Loading habits…</p>}
      {isError && <p className="text-sm text-destructive">Could not load habits.</p>}

      {!isLoading && !isError && habits.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No habits yet. Create one to start building a streak.
        </div>
      )}

      {!isLoading && !isError && habits.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}

      <HabitFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
