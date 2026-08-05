from __future__ import annotations

import uuid
from datetime import date as date_
from typing import TYPE_CHECKING

from sqlalchemy import Date, ForeignKey, Integer, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import TimestampedBase

if TYPE_CHECKING:
    from app.models.habit import Habit


class HabitLog(TimestampedBase):
    """One row per (habit, calendar day) the user logged. user_id is denormalized
    from the parent habit so the cross-habit activity heatmap can query directly
    without joining through habits."""

    __tablename__ = "habit_logs"
    __table_args__ = (UniqueConstraint("habit_id", "log_date", name="uq_habit_logs_habit_date"),)

    habit_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("habits.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    log_date: Mapped[date_] = mapped_column(Date, index=True)
    count: Mapped[int] = mapped_column(Integer, default=1, server_default="1")
    note: Mapped[str | None] = mapped_column(Text, default=None)

    habit: Mapped["Habit"] = relationship(back_populates="logs")
