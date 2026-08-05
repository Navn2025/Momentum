export function isoToDatetimeLocal(iso: string | null): string {
  if (!iso) return ""
  const date = new Date(iso)
  const localOffsetMs = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - localOffsetMs).toISOString().slice(0, 16)
}

export function datetimeLocalToIso(value: string): string | null {
  if (!value) return null
  return new Date(value).toISOString()
}
