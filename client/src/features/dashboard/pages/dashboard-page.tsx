import { Flame, ListTodo, Plus, Sparkles, Target, Timer, TrendingUp } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { useAuth } from "@/features/auth/context/auth-context"
import { PRIORITY_BADGE_CLASSES, PRIORITY_LABELS } from "@/features/tasks/constants/task-constants"
import { useLogHabit, useUnlogHabit } from "@/features/habits/hooks/use-habit-mutations"
import { todayIsoDate } from "@/features/habits/lib/today"

import { StatTile } from "../components/stat-tile"
import { useDashboardSummary } from "../hooks/use-dashboard-summary"

function formatDeadline(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

export function DashboardPage() {
  const { user } = useAuth()
  const { data: summary, isLoading } = useDashboardSummary()
  const logHabit = useLogHabit()
  const unlogHabit = useUnlogHabit()

  if (isLoading || !summary) {
    return <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
  }

  const toggleHabit = (habitId: string, logged: boolean) => {
    const logDate = todayIsoDate()
    if (logged) {
      unlogHabit.mutate({ id: habitId, logDate })
    } else {
      logHabit.mutate({ id: habitId, logDate })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back{user ? `, ${user.full_name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-muted-foreground">Here's where things stand today.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Productivity score" value={summary.productivity_score} icon={TrendingUp} />
        <StatTile label="Current streak" value={`${summary.current_streak}d`} icon={Flame} />
        <StatTile
          label="Focus today"
          value={`${summary.pomodoro_today.focus_minutes}m`}
          sublabel={`${summary.pomodoro_today.focus_sessions_completed} sessions`}
          icon={Timer}
        />
        <StatTile label="Tasks due today" value={summary.today_tasks.length} icon={ListTodo} />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <Link to="/tasks">
            <Plus className="size-3.5" data-icon="inline-start" />
            New task
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/habits">
            <Plus className="size-3.5" data-icon="inline-start" />
            New habit
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/goals">
            <Plus className="size-3.5" data-icon="inline-start" />
            New goal
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/pomodoro">
            <Timer className="size-3.5" data-icon="inline-start" />
            Start focus session
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Today's tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.today_tasks.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing due today.</p>
            )}
            {summary.today_tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate">{task.title}</span>
                <Badge className={PRIORITY_BADGE_CLASSES[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
              </div>
            ))}
            <Link to="/tasks" className="block text-xs text-muted-foreground hover:text-foreground">
              View all tasks →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Today's habits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.today_habits.length === 0 && (
              <p className="text-sm text-muted-foreground">No habits yet.</p>
            )}
            {summary.today_habits.map((habit) => (
              <label key={habit.id} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={habit.logged_today}
                  onCheckedChange={() => toggleHabit(habit.id, habit.logged_today)}
                />
                <span className="size-2 rounded-full" style={{ backgroundColor: habit.color }} />
                <span className="truncate">{habit.title}</span>
              </label>
            ))}
            <Link to="/habits" className="block text-xs text-muted-foreground hover:text-foreground">
              View all habits →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Today's goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {summary.today_goals.length === 0 && (
              <p className="text-sm text-muted-foreground">No active goals.</p>
            )}
            {summary.today_goals.map((goal) => (
              <div key={goal.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="truncate">{goal.title}</span>
                  <span className="text-xs text-muted-foreground">{goal.progress_percent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${goal.progress_percent}%` }} />
                </div>
              </div>
            ))}
            <Link to="/goals" className="block text-xs text-muted-foreground hover:text-foreground">
              View all goals →
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Upcoming deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.upcoming_deadlines.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing due in the next 7 days.</p>
            )}
            {summary.upcoming_deadlines.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="truncate">{item.title}</span>
                <span className="text-xs text-muted-foreground">{formatDeadline(item.deadline)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="size-4" />
              AI insight
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your AI productivity coach arrives in Phase 4 — it'll turn everything above into a weekly
              reflection and next-step recommendations.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Deeper analytics</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Weekly/monthly/yearly trends, category breakdown, and more.</p>
          <Button asChild variant="outline" size="sm">
            <Link to="/analytics">
              <Target className="size-3.5" data-icon="inline-start" />
              Open analytics
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
