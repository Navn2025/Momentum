import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { journalApi } from "../api/journal-api"
import type { UpsertJournalEntryPayload } from "../types/journal.types"

export function useJournalEntry(entryDate: string) {
  return useQuery({
    queryKey: ["journal", "entry", entryDate],
    queryFn: () => journalApi.getEntry(entryDate),
  })
}

export function useWeeklySummary(weekStart?: string) {
  return useQuery({
    queryKey: ["journal", "weekly-summary", weekStart],
    queryFn: () => journalApi.weeklySummary(weekStart),
  })
}

export function useUpsertJournalEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpsertJournalEntryPayload) => journalApi.upsertEntry(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["journal"] }),
  })
}
