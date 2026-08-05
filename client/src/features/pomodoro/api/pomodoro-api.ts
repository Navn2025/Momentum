import { apiClient } from "@/shared/lib/api-client"

import type { PomodoroSession, PomodoroStats, SessionType, StatsPeriod } from "../types/pomodoro.types"

export const pomodoroApi = {
  start: (sessionType: SessionType, plannedMinutes: number, taskId?: string) =>
    apiClient
      .post<PomodoroSession>("/pomodoro/sessions", {
        session_type: sessionType,
        planned_minutes: plannedMinutes,
        task_id: taskId ?? null,
      })
      .then((res) => res.data),

  complete: (sessionId: string, actualMinutes: number) =>
    apiClient
      .post<PomodoroSession>(`/pomodoro/sessions/${sessionId}/complete`, null, {
        params: { actual_minutes: actualMinutes },
      })
      .then((res) => res.data),

  cancel: (sessionId: string, actualMinutes: number) =>
    apiClient
      .post<PomodoroSession>(`/pomodoro/sessions/${sessionId}/cancel`, null, {
        params: { actual_minutes: actualMinutes },
      })
      .then((res) => res.data),

  stats: (period: StatsPeriod) =>
    apiClient.get<PomodoroStats>("/pomodoro/stats", { params: { period } }).then((res) => res.data),
}
