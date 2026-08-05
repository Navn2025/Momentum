import { apiClient } from "@/shared/lib/api-client"

import type { CreateGoalPayload, Goal, GoalMilestone, GoalStatus, UpdateGoalPayload } from "../types/goal.types"

export const goalsApi = {
  list: (status?: GoalStatus) =>
    apiClient.get<Goal[]>("/goals", { params: status ? { status_: status } : undefined }).then((res) => res.data),

  create: (payload: CreateGoalPayload) => apiClient.post<Goal>("/goals", payload).then((res) => res.data),

  update: (id: string, payload: UpdateGoalPayload) =>
    apiClient.patch<Goal>(`/goals/${id}`, payload).then((res) => res.data),

  remove: (id: string) => apiClient.delete(`/goals/${id}`),

  addMilestone: (goalId: string, title: string, targetDate?: string | null) =>
    apiClient
      .post<GoalMilestone>(`/goals/${goalId}/milestones`, { title, target_date: targetDate ?? null })
      .then((res) => res.data),

  updateMilestone: (goalId: string, milestoneId: string, payload: Partial<Pick<GoalMilestone, "title" | "is_completed">>) =>
    apiClient.patch<GoalMilestone>(`/goals/${goalId}/milestones/${milestoneId}`, payload).then((res) => res.data),

  removeMilestone: (goalId: string, milestoneId: string) =>
    apiClient.delete(`/goals/${goalId}/milestones/${milestoneId}`),
}
