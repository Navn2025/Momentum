import { useQuery } from "@tanstack/react-query"

import { tasksApi } from "../api/tasks-api"
import type { TaskFilters } from "../types/task.types"

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => tasksApi.list(filters),
  })
}
