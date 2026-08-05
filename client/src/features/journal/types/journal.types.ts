export interface JournalEntry {
  id: string
  entry_date: string
  mood: number | null
  energy_level: number | null
  morning_plan: string | null
  evening_reflection: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface UpsertJournalEntryPayload {
  entry_date: string
  mood?: number | null
  energy_level?: number | null
  morning_plan?: string | null
  evening_reflection?: string | null
  notes?: string | null
}

export interface WeeklySummary {
  week_start: string
  week_end: string
  days_logged: number
  average_mood: number | null
  average_energy: number | null
  entries: JournalEntry[]
}
