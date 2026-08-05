import { apiClient } from "@/shared/lib/api-client"

import type { JournalEntry, UpsertJournalEntryPayload, WeeklySummary } from "../types/journal.types"

export const journalApi = {
  getEntry: (entryDate: string) =>
    apiClient
      .get<JournalEntry>(`/journal/entries/${entryDate}`)
      .then((res) => res.data)
      .catch((error) => {
        if (error?.response?.status === 404) return null
        throw error
      }),

  upsertEntry: (payload: UpsertJournalEntryPayload) =>
    apiClient.put<JournalEntry>("/journal/entries", payload).then((res) => res.data),

  weeklySummary: (weekStart?: string) =>
    apiClient
      .get<WeeklySummary>("/journal/weekly-summary", { params: weekStart ? { week_start: weekStart } : undefined })
      .then((res) => res.data),
}
