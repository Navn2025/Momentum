import { Bell, Check } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { useMarkAllRead, useMarkRead } from "../hooks/use-notification-mutations"
import { useNotifications } from "../hooks/use-notifications"
import type { Notification } from "../types/notification.types"

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function NotificationRow({ notification, onRead }: { notification: Notification; onRead: (id: string) => void }) {
  const content = (
    <div
      className={cn("space-y-0.5 border-b px-4 py-2.5 text-sm last:border-b-0", !notification.is_read && "bg-muted/40")}
      onClick={() => !notification.is_read && onRead(notification.id)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{notification.title}</span>
        <span className="shrink-0 text-[10px] text-muted-foreground">{timeAgo(notification.created_at)}</span>
      </div>
      <p className="text-xs text-muted-foreground">{notification.message}</p>
    </div>
  )

  if (notification.link) {
    return (
      <Link to={notification.link} className="block hover:bg-muted/60">
        {content}
      </Link>
    )
  }
  return <div className="hover:bg-muted/60">{content}</div>
}

export function NotificationBell() {
  const { data } = useNotifications()
  const markRead = useMarkRead()
  const markAllRead = useMarkAllRead()

  const unreadCount = data?.unread_count ?? 0
  const items = data?.items ?? []

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="p-0">
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <span className="text-sm font-medium">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-6 px-1.5 text-xs" onClick={() => markAllRead.mutate()}>
              <Check className="size-3" data-icon="inline-start" />
              Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">No notifications yet.</p>}
          {items.map((notification) => (
            <NotificationRow key={notification.id} notification={notification} onRead={(id) => markRead.mutate(id)} />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
