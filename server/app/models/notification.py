from __future__ import annotations

import uuid

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import TimestampedBase

NOTIFICATION_TYPES = (
    "task_reminder",
    "deadline_reminder",
    "habit_reminder",
    "goal_reminder",
    "pomodoro_reminder",
    "weekly_summary",
    "achievement",
)


class Notification(TimestampedBase):
    __tablename__ = "notifications"
    __table_args__ = (CheckConstraint(f"type IN {NOTIFICATION_TYPES}", name="ck_notifications_type"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    type: Mapped[str] = mapped_column(String(30))
    title: Mapped[str] = mapped_column(String(255))
    message: Mapped[str] = mapped_column(Text)
    # Frontend route the notification should navigate to when clicked, e.g. "/tasks".
    link: Mapped[str | None] = mapped_column(String(255), default=None)
    # The task/goal/etc. this notification is about, if any — lets scheduled
    # reminder jobs dedupe ("did I already remind about this task today?")
    # without parsing the message text.
    related_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), default=None, index=True)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false", index=True)
