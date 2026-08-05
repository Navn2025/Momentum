from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import TimestampedBase
from app.models.task_label_link import task_label_links

if TYPE_CHECKING:
    from app.models.subtask import SubTask
    from app.models.task_attachment import TaskAttachment
    from app.models.task_label import TaskLabel

TASK_STATUSES = ("todo", "in_progress", "done", "archived")
TASK_PRIORITIES = ("low", "medium", "high", "urgent")
RECURRENCE_RULES = ("none", "daily", "weekly", "monthly")


class Task(TimestampedBase):
    __tablename__ = "tasks"
    __table_args__ = (
        CheckConstraint(f"status IN {TASK_STATUSES}", name="ck_tasks_status"),
        CheckConstraint(f"priority IN {TASK_PRIORITIES}", name="ck_tasks_priority"),
        CheckConstraint(f"recurrence_rule IN {RECURRENCE_RULES}", name="ck_tasks_recurrence_rule"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text, default=None)
    notes: Mapped[str | None] = mapped_column(Text, default=None)
    category: Mapped[str | None] = mapped_column(String(100), default=None, index=True)
    status: Mapped[str] = mapped_column(String(20), default="todo", server_default="todo", index=True)
    priority: Mapped[str] = mapped_column(String(20), default="medium", server_default="medium")
    estimated_minutes: Mapped[int | None] = mapped_column(Integer, default=None)
    actual_minutes: Mapped[int | None] = mapped_column(Integer, default=None)
    deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None, index=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)
    # "none" | "daily" | "weekly" | "monthly" — completing a recurring task
    # spawns the next occurrence (see TaskService.complete_task).
    recurrence_rule: Mapped[str] = mapped_column(String(20), default="none", server_default="none")
    # Manual ordering within a Kanban status column; independent of created_at.
    position: Mapped[int] = mapped_column(Integer, default=0, server_default="0")

    subtasks: Mapped[list["SubTask"]] = relationship(
        back_populates="task", cascade="all, delete-orphan", order_by="SubTask.position"
    )
    attachments: Mapped[list["TaskAttachment"]] = relationship(
        back_populates="task", cascade="all, delete-orphan"
    )
    labels: Mapped[list["TaskLabel"]] = relationship(secondary=task_label_links, back_populates="tasks")
