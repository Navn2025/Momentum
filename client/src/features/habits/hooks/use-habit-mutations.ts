import { useMutation, useQueryClient } from "@tanstack/react-query"

import { habitsApi } from "../api/habits-api"
import type { CreateHabitPayload, UpdateHabitPayload } from "../types/habit.types"

export function useCreateHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateHabitPayload) => habitsApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  })
}

export function useUpdateHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateHabitPayload }) => habitsApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  })
}

export function useDeleteHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => habitsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  })
}

export function useLogHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, logDate }: { id: string; logDate: string }) => habitsApi.log(id, logDate),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  })
}

export function useUnlogHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, logDate }: { id: string; logDate: string }) => habitsApi.unlog(id, logDate),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  })
}
