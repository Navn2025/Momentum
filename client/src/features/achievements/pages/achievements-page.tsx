import { Flame, ListTodo, Lock, Repeat, Target, Timer, type LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { useAchievements } from "../hooks/use-achievements"
import type { Achievement } from "../types/achievement.types"

const CATEGORY_ICON: Record<Achievement["category"], LucideIcon> = {
  streak: Flame,
  tasks: ListTodo,
  focus: Timer,
  habit: Repeat,
  goal: Target,
}

const CATEGORY_LABEL: Record<Achievement["category"], string> = {
  streak: "Streaks",
  tasks: "Tasks",
  focus: "Focus time",
  habit: "Habits",
  goal: "Goals",
}

function AchievementBadge({ achievement }: { achievement: Achievement }) {
  const Icon = CATEGORY_ICON[achievement.category]
  const unlockedDate = achievement.unlocked_at
    ? new Date(achievement.unlocked_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : null

  return (
    <Card className={cn("gap-2 py-4", !achievement.unlocked && "opacity-60")}>
      <CardContent className="flex flex-col items-center gap-2 px-4 text-center">
        <div
          className={cn(
            "relative flex size-12 items-center justify-center rounded-full",
            achievement.unlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}
        >
          <Icon className="size-5" />
          {!achievement.unlocked && (
            <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-background text-muted-foreground ring-1 ring-border">
              <Lock className="size-3" />
            </span>
          )}
        </div>
        <p className="text-sm font-medium">{achievement.title}</p>
        <p className="text-xs text-muted-foreground">{achievement.description}</p>
        {unlockedDate && <p className="text-[10px] text-muted-foreground">Unlocked {unlockedDate}</p>}
      </CardContent>
    </Card>
  )
}

export function AchievementsPage() {
  const { data: achievements = [], isLoading, isError } = useAchievements()

  const byCategory = new Map<Achievement["category"], Achievement[]>()
  for (const achievement of achievements) {
    const list = byCategory.get(achievement.category) ?? []
    list.push(achievement)
    byCategory.set(achievement.category, list)
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Achievements</h1>
        <p className="text-muted-foreground">
          {unlockedCount} of {achievements.length} unlocked.
        </p>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading achievements…</p>}
      {isError && <p className="text-sm text-destructive">Could not load achievements.</p>}

      {[...byCategory.entries()].map(([category, items]) => (
        <div key={category} className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">{CATEGORY_LABEL[category]}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((achievement) => (
              <AchievementBadge key={achievement.key} achievement={achievement} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
