import { apiClient } from "@/shared/lib/api-client"

import type {
  CreateLabelPayload,
  CreateTaskPayload,
  SubTask,
  Task,
  TaskAttachment,
  TaskFilters,
  TaskLabel,
  TaskListResponse,
  UpdateTaskPayload,
} from "../types/task.types"

export const tasksApi = {
  list: (filters: TaskFilters) =>
    apiClient.get<TaskListResponse>("/tasks", { params: filters }).then((res) => res.data),

  get: (id: string) => apiClient.get<Task>(`/tasks/${id}`).then((res) => res.data),

  create: (payload: CreateTaskPayload) => apiClient.post<Task>("/tasks", payload).then((res) => res.data),

  update: (id: string, payload: UpdateTaskPayload) =>
    apiClient.patch<Task>(`/tasks/${id}`, payload).then((res) => res.data),

  remove: (id: string) => apiClient.delete(`/tasks/${id}`),

  addSubtask: (taskId: string, title: string) =>
    apiClient.post<SubTask>(`/tasks/${taskId}/subtasks`, { title }).then((res) => res.data),

  updateSubtask: (
    taskId: string,
    subtaskId: string,
    payload: Partial<Pick<SubTask, "title" | "is_completed" | "position">>
  ) => apiClient.patch<SubTask>(`/tasks/${taskId}/subtasks/${subtaskId}`, payload).then((res) => res.data),

  removeSubtask: (taskId: string, subtaskId: string) =>
    apiClient.delete(`/tasks/${taskId}/subtasks/${subtaskId}`),

  listLabels: () => apiClient.get<TaskLabel[]>("/tasks/labels").then((res) => res.data),

  createLabel: (payload: CreateLabelPayload) =>
    apiClient.post<TaskLabel>("/tasks/labels", payload).then((res) => res.data),

  removeLabel: (id: string) => apiClient.delete(`/tasks/labels/${id}`),

  uploadAttachment: (taskId: string, file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    return apiClient
      .post<TaskAttachment>(`/tasks/${taskId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => res.data)
  },

  removeAttachment: (taskId: string, attachmentId: string) =>
    apiClient.delete(`/tasks/${taskId}/attachments/${attachmentId}`),
}
