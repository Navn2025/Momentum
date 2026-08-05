import { useQuery } from "@tanstack/react-query"

import { pomodoroApi } from "../api/pomodoro-api"
import type { StatsPeriod } from "../types/pomodoro.types"

export function usePomodoroStats(period: StatsPeriod) {
  return useQuery({
    queryKey: ["pomodoro", "stats", period],
    queryFn: () => pomodoroApi.stats(period),
  })
}
