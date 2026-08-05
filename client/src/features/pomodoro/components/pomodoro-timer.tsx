import { Pause, Play, RotateCcw, SkipForward } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { usePomodoroTimer, type TimerSettings } from "../hooks/use-pomodoro-timer"
import type { SessionType } from "../types/pomodoro.types"

const SESSION_LABELS: Record<SessionType, string> = {
  focus: "Focus",
  short_break: "Short break",
  long_break: "Long break",
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds)
  const minutes = Math.floor(clamped / 60)
  const seconds = clamped % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function PomodoroTimer({ settings }: { settings: TimerSettings }) {
  const { sessionType, secondsRemaining, isRunning, completedFocusCount, start, pause, reset, skip } =
    usePomodoroTimer(settings)

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardContent className="flex flex-col items-center gap-6 py-10">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            sessionType === "focus"
              ? "bg-primary/10 text-primary"
              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          )}
        >
          {SESSION_LABELS[sessionType]}
        </span>
        <span className="font-mono text-6xl font-semibold tabular-nums">{formatTime(secondsRemaining)}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Reset" onClick={reset}>
            <RotateCcw className="size-4" />
          </Button>
          <Button size="lg" className="w-32" onClick={() => (isRunning ? pause() : void start())}>
            {isRunning ? (
              <Pause className="size-4" data-icon="inline-start" />
            ) : (
              <Play className="size-4" data-icon="inline-start" />
            )}
            {isRunning ? "Pause" : "Start"}
          </Button>
          <Button variant="outline" size="icon" aria-label="Skip" onClick={skip}>
            <SkipForward className="size-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {completedFocusCount} focus session{completedFocusCount === 1 ? "" : "s"} completed
        </p>
      </CardContent>
    </Card>
  )
}
