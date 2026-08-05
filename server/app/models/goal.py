from __future__ import annotations

import uuid
from datetime import date as date_
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import TimestampedBase

if TYPE_CHECKING:
    from app.models.goal_milestone import GoalMilestone

GOAL_TYPES = ("long_term", "short_term")
GOAL_STATUSES = ("active", "completed", "abandoned")


class Goal(TimestampedBase):
    __tablename__ = "goals"
    __table_args__ = (
        CheckConstraint(f"goal_type IN {GOAL_TYPES}", name="ck_goals_goal_type"),
        CheckConstraint(f"status IN {GOAL_STATUSES}", name="ck_goals_status"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text, default=None)
    category: Mapped[str | None] = mapped_column(String(100), default=None)
    goal_type: Mapped[str] = mapped_column(String(20), default="short_term", server_default="short_term")
    status: Mapped[str] = mapped_column(String(20), default="active", server_default="active", index=True)
    start_date: Mapped[date_] = mapped_column(Date)
    target_date: Mapped[date_ | None] = mapped_column(Date, default=None)
    # Only consulted when the goal has no milestones — otherwise progress is
    # derived from milestone completion (see GoalService._progress_percent).
    manual_progress_percent: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)

    milestones: Mapped[list["GoalMilestone"]] = relationship(
        back_populates="goal", cascade="all, delete-orphan", order_by="GoalMilestone.position"
    )
