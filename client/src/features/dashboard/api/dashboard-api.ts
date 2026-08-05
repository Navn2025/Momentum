import { apiClient } from "@/shared/lib/api-client"

import type { DashboardSummary } from "../types/dashboard.types"

export const dashboardApi = {
  getSummary: () => apiClient.get<DashboardSummary>("/dashboard/summary").then((res) => res.data),
}
