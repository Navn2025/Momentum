import { useQuery } from "@tanstack/react-query"

import { goalsApi } from "../api/goals-api"
import type { GoalStatus } from "../types/goal.types"

export function useGoals(status?: GoalStatus) {
  return useQuery({
    queryKey: ["goals", { status }],
    queryFn: () => goalsApi.list(status),
  })
}
