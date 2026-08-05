import { useState } from "react"
import { LayoutGrid, List, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { PRIORITY_LABELS, STATUS_COLUMNS, STATUS_LABELS } from "../constants/task-constants"
import { TaskCard } from "../components/task-card"
import { TaskFormDialog } from "../components/task-form-dialog"
import { useTasks } from "../hooks/use-tasks"
import type { TaskFilters, TaskPriority, TaskStatus } from "../types/task.types"

type ViewMode = "list" | "kanban"

export function TasksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all")
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all")
  const [createOpen, setCreateOpen] = useState(false)

  const filters: TaskFilters = {
    search: search || undefined,
    status: viewMode === "list" && statusFilter !== "all" ? statusFilter : undefined,
    priority: priorityFilter !== "all" ? priorityFilter : undefined,
    sort_by: "created_at",
    sort_dir: "desc",
    page_size: 200,
  }

  const { data, isLoading, isError } = useTasks(filters)
  const tasks = data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">Everything on your plate, in one place.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" data-icon="inline-start" />
          New task
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        {viewMode === "list" && (
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TaskStatus | "all")}>
            <SelectTrigger className="w-auto">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as TaskPriority | "all")}>
          <SelectTrigger className="w-auto">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto flex items-center gap-1 rounded-lg border p-0.5">
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label="List view"
            onClick={() => setViewMode("list")}
          >
            <List className="size-4" />
          </Button>
          <Button
            variant={viewMode === "kanban" ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label="Kanban view"
            onClick={() => setViewMode("kanban")}
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading tasks…</p>}
      {isError && <p className="text-sm text-destructive">Could not load tasks.</p>}

      {!isLoading && !isError && tasks.length === 0 && (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No tasks yet. Create your first one to get started.
        </div>
      )}

      {!isLoading && !isError && tasks.length > 0 && viewMode === "list" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}

      {!isLoading && !isError && viewMode === "kanban" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATUS_COLUMNS.map((column) => {
            const columnTasks = tasks.filter((t) => t.status === column)
            return (
              <div key={column} className="space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  {STATUS_LABELS[column]}
                  <span className="rounded-full bg-muted px-1.5 text-xs">{columnTasks.length}</span>
                </h2>
                <div className="space-y-3">
                  {columnTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <TaskFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}
