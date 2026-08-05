import { apiClient } from "@/shared/lib/api-client"

import type { Achievement } from "../types/achievement.types"

export const achievementsApi = {
  list: () => apiClient.get<Achievement[]>("/achievements").then((res) => res.data),
}
