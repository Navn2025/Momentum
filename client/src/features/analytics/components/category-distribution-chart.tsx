import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import { useTheme } from "@/app/theme-provider"

import { CHART_COLORS } from "../lib/chart-colors"
import type { CategoryCount } from "../types/analytics.types"

export function CategoryDistributionChart({ data }: { data: CategoryCount[] }) {
  const { resolvedTheme } = useTheme()
  const color = CHART_COLORS[resolvedTheme].blue

  if (data.length === 0) {
    return <p className="text-sm text-muted-foreground">No tasks in this period yet.</p>
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          className="fill-muted-foreground"
        />
        <YAxis
          type="category"
          dataKey="category"
          width={100}
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          className="fill-muted-foreground"
        />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        <Bar dataKey="count" fill={color} radius={[0, 4, 4, 0]} maxBarSize={20} />
      </BarChart>
    </ResponsiveContainer>
  )
}
