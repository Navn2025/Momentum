import { useMemo } from "react"

import { useTheme } from "@/app/theme-provider"
import { cn } from "@/lib/utils"

export interface ActivityHeatmapEntry {
  date: string
  count: number
}

interface ActivityHeatmapProps {
  data: ActivityHeatmapEntry[]
  weeks?: number
  className?: string
  emptyLabel?: string
  unitLabel?: string
}

const LEVEL_COLORS = {
  light: ["#ebedf0", "#5cc386", "#3aad6c", "#1f8f54", "#0c6f3d"],
  dark: ["#2c2c2a", "#146c34", "#22a352", "#34c76a", "#4ade80"],
}

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function levelFor(count: number, max: number): number {
  if (count <= 0) return 0
  if (max <= 1) return count > 0 ? 2 : 0
  const ratio = count / max
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

/**
 * GitHub-style contribution heatmap. Reused for habit activity, dashboard
 * overview, and (later) GitHub/LeetCode integration activity — anything
 * shaped as { date, count }[].
 */
export function ActivityHeatmap({
  data,
  weeks = 53,
  className,
  emptyLabel = "No activity",
  unitLabel = "activity",
}: ActivityHeatmapProps) {
  const { resolvedTheme } = useTheme()
  const colors = LEVEL_COLORS[resolvedTheme]

  const { columns, monthMarkers, maxCount } = useMemo(() => {
    const countByDate = new Map(data.map((entry) => [entry.date, entry.count]))

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const totalDays = weeks * 7
    const start = new Date(today)
    start.setDate(start.getDate() - totalDays + 1)
    // Align the grid so the first column starts on a Sunday.
    start.setDate(start.getDate() - start.getDay())

    const days: { date: string; count: number; inRange: boolean }[] = []
    const cursor = new Date(start)
    while (cursor <= today) {
      const key = toDateKey(cursor)
      days.push({ date: key, count: countByDate.get(key) ?? 0, inRange: cursor <= today })
      cursor.setDate(cursor.getDate() + 1)
    }

    const cols: (typeof days)[] = []
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7))
    }

    const markers: { index: number; label: string }[] = []
    let lastMonth = -1
    cols.forEach((col, index) => {
      const firstDay = new Date(col[0].date)
      const month = firstDay.getMonth()
      if (month !== lastMonth) {
        markers.push({ index, label: MONTH_LABELS[month] })
        lastMonth = month
      }
    })

    const max = Math.max(1, ...data.map((entry) => entry.count))

    return { columns: cols, monthMarkers: markers, maxCount: max }
  }, [data, weeks])

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div className="flex gap-[3px] pl-6 text-[10px] text-muted-foreground">
        {columns.map((_, index) => {
          const marker = monthMarkers.find((m) => m.index === index)
          return (
            <div key={index} className="w-[11px]">
              {marker?.label}
            </div>
          )
        })}
      </div>
      <div className="flex gap-[3px]">
        <div className="flex flex-col gap-[3px] pr-1 text-[10px] text-muted-foreground">
          {DAY_LABELS.map((label, index) => (
            <div key={index} className="h-[11px] leading-[11px]">
              {label}
            </div>
          ))}
        </div>
        {columns.map((col, colIndex) => (
          <div key={colIndex} className="flex flex-col gap-[3px]">
            {col.map((day) => {
              const level = levelFor(day.count, maxCount)
              return (
                <div
                  key={day.date}
                  title={
                    day.inRange
                      ? day.count > 0
                        ? `${day.count} ${unitLabel} on ${day.date}`
                        : `${emptyLabel} on ${day.date}`
                      : undefined
                  }
                  className={cn("size-[11px] rounded-[2px]", !day.inRange && "opacity-0")}
                  style={{ backgroundColor: colors[level] }}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-end gap-1 pt-1 text-[10px] text-muted-foreground">
        <span>Less</span>
        {colors.map((color, index) => (
          <div key={index} className="size-[11px] rounded-[2px]" style={{ backgroundColor: color }} />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}
