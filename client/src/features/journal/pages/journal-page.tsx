import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { useJournalEntry, useUpsertJournalEntry, useWeeklySummary } from "../hooks/use-journal"
import { todayIsoDate } from "../lib/today"

const MOOD_EMOJI = ["😞", "🙁", "😐", "🙂", "😄"]
const ENERGY_EMOJI = ["🪫", "🔋", "🔋", "⚡", "⚡"]

function shiftDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function ScalePicker({
  emoji,
  value,
  onChange,
}: {
  emoji: string[]
  value: number | null
  onChange: (value: number) => void
}) {
  return (
    <div className="flex gap-1.5">
      {emoji.map((symbol, index) => {
        const optionValue = index + 1
        return (
          <button
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
            className={cn(
              "flex size-9 items-center justify-center rounded-lg border text-lg transition-colors",
              value === optionValue ? "border-primary bg-primary/10" : "border-border hover:bg-muted"
            )}
          >
            {symbol}
          </button>
        )
      })}
    </div>
  )
}

export function JournalPage() {
  const [selectedDate, setSelectedDate] = useState(todayIsoDate())
  const { data: entry, isLoading } = useJournalEntry(selectedDate)
  const { data: summary } = useWeeklySummary()
  const upsertEntry = useUpsertJournalEntry()

  const [mood, setMood] = useState<number | null>(null)
  const [energy, setEnergy] = useState<number | null>(null)
  const [morningPlan, setMorningPlan] = useState("")
  const [eveningReflection, setEveningReflection] = useState("")
  const [notes, setNotes] = useState("")
  const [showSaved, setShowSaved] = useState(false)

  useEffect(() => {
    setMood(entry?.mood ?? null)
    setEnergy(entry?.energy_level ?? null)
    setMorningPlan(entry?.morning_plan ?? "")
    setEveningReflection(entry?.evening_reflection ?? "")
    setNotes(entry?.notes ?? "")
  }, [entry, selectedDate])

  useEffect(() => {
    if (!showSaved) return
    const timeout = setTimeout(() => setShowSaved(false), 2000)
    return () => clearTimeout(timeout)
  }, [showSaved])

  const handleSave = async () => {
    await upsertEntry.mutateAsync({
      entry_date: selectedDate,
      mood,
      energy_level: energy,
      morning_plan: morningPlan || null,
      evening_reflection: eveningReflection || null,
      notes: notes || null,
    })
    setShowSaved(true)
  }

  const isToday = selectedDate === todayIsoDate()

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Journal</h1>
            <p className="text-muted-foreground">Plan your morning, reflect on your evening.</p>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous day"
              onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="w-32 text-center text-sm font-medium">
              {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next day"
              disabled={isToday}
              onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        {!isLoading && (
          <>
            <Card>
              <CardContent className="grid grid-cols-2 gap-6 pt-6">
                <div>
                  <p className="mb-2 text-sm font-medium">Mood</p>
                  <ScalePicker emoji={MOOD_EMOJI} value={mood} onChange={setMood} />
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">Energy</p>
                  <ScalePicker emoji={ENERGY_EMOJI} value={energy} onChange={setEnergy} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Morning planning</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={3}
                  placeholder="What do you want to get done today?"
                  value={morningPlan}
                  onChange={(e) => setMorningPlan(e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Evening reflection</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={3}
                  placeholder="How did today go?"
                  value={eveningReflection}
                  onChange={(e) => setEveningReflection(e.target.value)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea rows={2} placeholder="Anything else…" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </CardContent>
            </Card>

            <div className="flex items-center gap-3">
              <Button onClick={() => void handleSave()} disabled={upsertEntry.isPending}>
                {upsertEntry.isPending ? "Saving…" : "Save entry"}
              </Button>
              {showSaved && <span className="text-xs text-muted-foreground">Saved</span>}
            </div>
          </>
        )}
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-sm font-medium">This week</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {summary && summary.days_logged > 0 ? (
            <>
              <div className="flex justify-between text-muted-foreground">
                <span>Days logged</span>
                <span className="text-foreground">{summary.days_logged} / 7</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Avg mood</span>
                <span className="text-foreground">{summary.average_mood ?? "—"}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Avg energy</span>
                <span className="text-foreground">{summary.average_energy ?? "—"}</span>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground">No entries yet this week.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
