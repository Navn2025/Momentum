import { useQuery } from "@tanstack/react-query"

import { calendarApi } from "../api/calendar-api"

export function useCalendarEvents(start: string, end: string) {
  return useQuery({
    queryKey: ["calendar", "events", start, end],
    queryFn: () => calendarApi.listEvents(start, end),
  })
}
