import { apiClient } from "@/shared/lib/api-client"

import type { CalendarEvent } from "../types/calendar.types"

export const calendarApi = {
  listEvents: (start: string, end: string) =>
    apiClient.get<CalendarEvent[]>("/calendar/events", { params: { start, end } }).then((res) => res.data),
}
