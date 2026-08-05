import { useState } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { PomodoroTimer } from "../components/pomodoro-timer"
import { DEFAULT_SETTINGS, type TimerSettings } from "../hooks/use-pomodoro-timer"
import { usePomodoroStats } from "../hooks/use-pomodoro-stats"

function StatCard({ label, minutes, sessions }: { label: string; minutes: number; sessions: number }) {
  return (
    <Card>
      <CardContent className="space-y-1 pt-6">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold">{minutes}m</p>
        <p className="text-xs text-muted-foreground">
          {sessions} session{sessions === 1 ? "" : "s"}
        </p>
      </CardContent>
    </Card>
  )
}

export function PomodoroPage() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS)
  const { data: daily } = usePomodoroStats("daily")
  const { data: weekly } = usePomodoroStats("weekly")
  const { data: monthly } = usePomodoroStats("monthly")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pomodoro</h1>
        <p className="text-muted-foreground">Focused work, timed.</p>
      </div>

      <PomodoroTimer settings={settings} />

      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Custom durations (minutes)</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-3">
          <div>
            <Label className="mb-1 text-xs">Focus</Label>
            <Input
              type="number"
              min={1}
              value={settings.focusMinutes}
              onChange={(e) => setSettings((s) => ({ ...s, focusMinutes: Number(e.target.value) || 1 }))}
            />
          </div>
          <div>
            <Label className="mb-1 text-xs">Short break</Label>
            <Input
              type="number"
              min={1}
              value={settings.shortBreakMinutes}
              onChange={(e) => setSettings((s) => ({ ...s, shortBreakMinutes: Number(e.target.value) || 1 }))}
            />
          </div>
          <div>
            <Label className="mb-1 text-xs">Long break</Label>
            <Input
              type="number"
              min={1}
              value={settings.longBreakMinutes}
              onChange={(e) => setSettings((s) => ({ ...s, longBreakMinutes: Number(e.target.value) || 1 }))}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Today" minutes={daily?.focus_minutes ?? 0} sessions={daily?.focus_sessions_completed ?? 0} />
        <StatCard
          label="This week"
          minutes={weekly?.focus_minutes ?? 0}
          sessions={weekly?.focus_sessions_completed ?? 0}
        />
        <StatCard
          label="This month"
          minutes={monthly?.focus_minutes ?? 0}
          sessions={monthly?.focus_sessions_completed ?? 0}
        />
      </div>
    </div>
  )
}
