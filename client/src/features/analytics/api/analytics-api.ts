import { apiClient } from "@/shared/lib/api-client"

import type { AnalyticsOverview, AnalyticsPeriod } from "../types/analytics.types"

export const analyticsApi = {
  getOverview: (period: AnalyticsPeriod) =>
    apiClient.get<AnalyticsOverview>("/analytics/overview", { params: { period } }).then((res) => res.data),
}
