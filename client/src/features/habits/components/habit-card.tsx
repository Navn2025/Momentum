import { useState } from "react"
import { Flame, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"

import { useDeleteHabit, useLogHabit, useUnlogHabit } from "../hooks/use-habit-mutations"
import { todayIsoDate } from "../lib/today"
import type { Habit } from "../types/habit.types"
import { HabitFormDialog } from "./habit-form-dialog"

const FREQUENCY_LABELS = { daily: "Daily", weekly: "Weekly", monthly: "Monthly" } as const

export function HabitCard({ habit }: { habit: Habit }) {
  const [editOpen, setEditOpen] = useState(false)
  const logHabit = useLogHabit()
  const unlogHabit = useUnlogHabit()
  const deleteHabit = useDeleteHabit()

  const handleDelete = () => {
    if (window.confirm(`Delete "${habit.title}"? This removes all of its logged history.`)) {
      deleteHabit.mutate(habit.id)
    }
  }

  const toggleToday = (checked: boolean) => {
    const logDate = todayIsoDate()
    if (checked) {
      logHabit.mutate({ id: habit.id, logDate })
    } else {
      unlogHabit.mutate({ id: habit.id, logDate })
    }
  }

  return (
    <>
      <Card className="gap-3 py-4">
        <CardContent className="space-y-3 px-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: habit.color }} />
              <button type="button" onClick={() => setEditOpen(true)} className="text-left text-sm font-medium hover:underline">
                {habit.title}
              </button>
            </div>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="icon-xs" aria-label="Edit habit" onClick={() => setEditOpen(true)}>
                <Pencil className="size-3.5" />
              </Button>
              <Button variant="ghost" size="icon-xs" aria-label="Delete habit" onClick={handleDelete}>
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{FREQUENCY_LABELS[habit.frequency]}</Badge>
            {habit.category && <Badge variant="outline">{habit.category}</Badge>}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Flame className="size-3.5 text-orange-500" />
                {habit.stats.current_streak} day streak
              </span>
              <span>{habit.stats.completion_rate}% complete</span>
            </div>
            <label className="flex items-center gap-1.5 text-xs">
              <Checkbox checked={habit.logged_today} onCheckedChange={(checked) => toggleToday(checked === true)} />
              Today
            </label>
          </div>
        </CardContent>
      </Card>
      <HabitFormDialog habit={habit} open={editOpen} onOpenChange={setEditOpen} />
    </>
  )
}
