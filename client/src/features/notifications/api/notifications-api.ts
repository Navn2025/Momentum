import { apiClient } from "@/shared/lib/api-client"

import type { NotificationListResponse } from "../types/notification.types"

export const notificationsApi = {
  list: (unreadOnly = false) =>
    apiClient
      .get<NotificationListResponse>("/notifications", { params: { unread_only: unreadOnly } })
      .then((res) => res.data),

  markRead: (id: string) => apiClient.post(`/notifications/${id}/read`),

  markAllRead: () => apiClient.post("/notifications/read-all"),

  remove: (id: string) => apiClient.delete(`/notifications/${id}`),
}
