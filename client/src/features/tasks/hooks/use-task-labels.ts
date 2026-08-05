import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { tasksApi } from "../api/tasks-api"
import type { CreateLabelPayload } from "../types/task.types"

export function useTaskLabels() {
  return useQuery({ queryKey: ["task-labels"], queryFn: tasksApi.listLabels })
}

export function useCreateTaskLabel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateLabelPayload) => tasksApi.createLabel(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["task-labels"] }),
  })
}

export function useDeleteTaskLabel() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tasksApi.removeLabel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task-labels"] })
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })
}
