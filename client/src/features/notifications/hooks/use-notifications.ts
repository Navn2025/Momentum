import { useQuery } from "@tanstack/react-query"

import { notificationsApi } from "../api/notifications-api"

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.list(),
    refetchInterval: 30_000,
  })
}
