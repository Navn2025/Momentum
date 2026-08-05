import { useCallback, useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { pomodoroApi } from "../api/pomodoro-api"
import type { SessionType } from "../types/pomodoro.types"

export interface TimerSettings {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  sessionsUntilLongBreak: number
}

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsUntilLongBreak: 4,
}

function durationFor(sessionType: SessionType, settings: TimerSettings): number {
  if (sessionType === "focus") return settings.focusMinutes
  if (sessionType === "short_break") return settings.shortBreakMinutes
  return settings.longBreakMinutes
}

export function usePomodoroTimer(settings: TimerSettings, taskId?: string) {
  const queryClient = useQueryClient()
  const [sessionType, setSessionType] = useState<SessionType>("focus")
  const [secondsRemaining, setSecondsRemaining] = useState(settings.focusMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedFocusCount, setCompletedFocusCount] = useState(0)
  const sessionIdRef = useRef<string | null>(null)
  const startedAtRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => setSecondsRemaining((s) => s - 1), 1000)
    return () => clearInterval(interval)
  }, [isRunning])

  const elapsedMinutes = useCallback(() => {
    if (!startedAtRef.current) return 0
    return Math.max(1, Math.round((Date.now() - startedAtRef.current) / 60000))
  }, [])

  const advanceSession = useCallback(() => {
    setCompletedFocusCount((count) => {
      const nextCount = sessionType === "focus" ? count + 1 : count

      const next: SessionType =
        sessionType !== "focus"
          ? "focus"
          : nextCount % settings.sessionsUntilLongBreak === 0
            ? "long_break"
            : "short_break"

      setSessionType(next)
      setSecondsRemaining(durationFor(next, settings) * 60)
      return nextCount
    })
    sessionIdRef.current = null
    startedAtRef.current = null
    void queryClient.invalidateQueries({ queryKey: ["pomodoro", "stats"] })
  }, [sessionType, settings, queryClient])

  useEffect(() => {
    if (!isRunning || secondsRemaining > 0) return
    setIsRunning(false)
    const sessionId = sessionIdRef.current
    if (sessionId) {
      void pomodoroApi.complete(sessionId, elapsedMinutes())
    }
    advanceSession()
  }, [secondsRemaining, isRunning, elapsedMinutes, advanceSession])

  const start = useCallback(async () => {
    if (!sessionIdRef.current) {
      const session = await pomodoroApi.start(sessionType, durationFor(sessionType, settings), taskId)
      sessionIdRef.current = session.id
      startedAtRef.current = Date.now()
    }
    setIsRunning(true)
  }, [sessionType, settings, taskId])

  const pause = useCallback(() => setIsRunning(false), [])

  const reset = useCallback(() => {
    setIsRunning(false)
    if (sessionIdRef.current) {
      void pomodoroApi.cancel(sessionIdRef.current, elapsedMinutes())
    }
    sessionIdRef.current = null
    startedAtRef.current = null
    setSecondsRemaining(durationFor(sessionType, settings) * 60)
  }, [sessionType, settings, elapsedMinutes])

  const skip = useCallback(() => {
    if (sessionIdRef.current) {
      void pomodoroApi.cancel(sessionIdRef.current, elapsedMinutes())
    }
    setIsRunning(false)
    advanceSession()
  }, [advanceSession, elapsedMinutes])

  return { sessionType, secondsRemaining, isRunning, completedFocusCount, start, pause, reset, skip }
}
