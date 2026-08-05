import { useMutation, useQueryClient } from "@tanstack/react-query"

import { goalsApi } from "../api/goals-api"
import type { CreateGoalPayload, GoalMilestone, UpdateGoalPayload } from "../types/goal.types"

export function useCreateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateGoalPayload) => goalsApi.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}

export function useUpdateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateGoalPayload }) => goalsApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}

export function useDeleteGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => goalsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}

export function useAddMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ goalId, title }: { goalId: string; title: string }) => goalsApi.addMilestone(goalId, title),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}

export function useUpdateMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      goalId,
      milestoneId,
      payload,
    }: {
      goalId: string
      milestoneId: string
      payload: Partial<Pick<GoalMilestone, "title" | "is_completed">>
    }) => goalsApi.updateMilestone(goalId, milestoneId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ goalId, milestoneId }: { goalId: string; milestoneId: string }) =>
      goalsApi.removeMilestone(goalId, milestoneId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  })
}
