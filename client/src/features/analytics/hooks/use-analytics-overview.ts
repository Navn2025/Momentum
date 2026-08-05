import { useQuery } from "@tanstack/react-query"

import { analyticsApi } from "../api/analytics-api"
import type { AnalyticsPeriod } from "../types/analytics.types"

export function useAnalyticsOverview(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: ["analytics", "overview", period],
    queryFn: () => analyticsApi.getOverview(period),
  })
}
