from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import TimestampedBase

if TYPE_CHECKING:
    from app.models.habit_log import HabitLog

HABIT_FREQUENCIES = ("daily", "weekly", "monthly")


class Habit(TimestampedBase):
    __tablename__ = "habits"
    __table_args__ = (CheckConstraint(f"frequency IN {HABIT_FREQUENCIES}", name="ck_habits_frequency"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text, default=None)
    category: Mapped[str | None] = mapped_column(String(100), default=None)
    color: Mapped[str] = mapped_column(String(7), default="#22c55e", server_default="#22c55e")
    frequency: Mapped[str] = mapped_column(String(20), default="daily", server_default="daily")
    # How many logs within one period (day/week/month) count that period as complete.
    target_per_period: Mapped[int] = mapped_column(Integer, default=1, server_default="1")
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")

    logs: Mapped[list["HabitLog"]] = relationship(back_populates="habit", cascade="all, delete-orphan")
