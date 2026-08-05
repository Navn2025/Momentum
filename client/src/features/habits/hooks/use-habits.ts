import { useQuery } from "@tanstack/react-query"

import { habitsApi } from "../api/habits-api"

export function useHabits(includeArchived = false) {
  return useQuery({
    queryKey: ["habits", { includeArchived }],
    queryFn: () => habitsApi.list(includeArchived),
  })
}

export function useHabitHeatmap() {
  return useQuery({
    queryKey: ["habits", "heatmap"],
    queryFn: habitsApi.heatmap,
  })
}
