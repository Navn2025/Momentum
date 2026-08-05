import { useState } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { CategoryDistributionChart } from "../components/category-distribution-chart"
import { FocusMinutesChart } from "../components/focus-minutes-chart"
import { TasksCompletedChart } from "../components/tasks-completed-chart"
import { useAnalyticsOverview } from "../hooks/use-analytics-overview"
import type { AnalyticsPeriod } from "../types/analytics.types"

const PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  weekly: "Last 7 days",
  monthly: "Last 30 days",
  yearly: "Last 12 months",
}

export function AnalyticsPage() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("weekly")
  const { data: overview, isLoading, isError } = useAnalyticsOverview(period)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Trends across tasks, habits, and focus time.</p>
        </div>
        <Select value={period} onValueChange={(v) => setPeriod(v as AnalyticsPeriod)}>
          <SelectTrigger className="w-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PERIOD_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading analytics…</p>}
      {isError && <p className="text-sm text-destructive">Could not load analytics.</p>}

      {overview && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardContent className="space-y-1 pt-6">
                <p className="text-xs text-muted-foreground">Productivity score</p>
                <p className="text-2xl font-semibold">{overview.productivity_score}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-6">
                <p className="text-xs text-muted-foreground">Task completion</p>
                <p className="text-2xl font-semibold">{overview.task_completion_rate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-6">
                <p className="text-xs text-muted-foreground">Habit completion</p>
                <p className="text-2xl font-semibold">{overview.habit_completion_rate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-6">
                <p className="text-xs text-muted-foreground">Focus hours</p>
                <p className="text-2xl font-semibold">{overview.focus_hours}h</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-6">
                <p className="text-xs text-muted-foreground">Goal progress</p>
                <p className="text-2xl font-semibold">{overview.goal_progress_average}%</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Tasks completed</CardTitle>
              </CardHeader>
              <CardContent>
                <TasksCompletedChart data={overview.daily_series} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Focus minutes</CardTitle>
              </CardHeader>
              <CardContent>
                <FocusMinutesChart data={overview.daily_series} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Tasks by category</CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryDistributionChart data={overview.category_distribution} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
