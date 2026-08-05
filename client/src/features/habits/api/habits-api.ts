import { apiClient } from "@/shared/lib/api-client"

import type { CreateHabitPayload, Habit, HabitLog, HeatmapEntry, UpdateHabitPayload } from "../types/habit.types"

export const habitsApi = {
  list: (includeArchived = false) =>
    apiClient
      .get<Habit[]>("/habits", { params: { include_archived: includeArchived } })
      .then((res) => res.data),

  create: (payload: CreateHabitPayload) => apiClient.post<Habit>("/habits", payload).then((res) => res.data),

  update: (id: string, payload: UpdateHabitPayload) =>
    apiClient.patch<Habit>(`/habits/${id}`, payload).then((res) => res.data),

  remove: (id: string) => apiClient.delete(`/habits/${id}`),

  log: (id: string, logDate: string) =>
    apiClient.post<HabitLog>(`/habits/${id}/logs`, { log_date: logDate }).then((res) => res.data),

  unlog: (id: string, logDate: string) => apiClient.delete(`/habits/${id}/logs/${logDate}`),

  heatmap: () => apiClient.get<HeatmapEntry[]>("/habits/heatmap").then((res) => res.data),
}
