from __future__ import annotations

import uuid
from datetime import date as date_

from sqlalchemy import CheckConstraint, Date, ForeignKey, Integer, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import TimestampedBase


class JournalEntry(TimestampedBase):
    """One entry per (user, calendar day) — morning plan, evening reflection, mood/energy."""

    __tablename__ = "journal_entries"
    __table_args__ = (
        UniqueConstraint("user_id", "entry_date", name="uq_journal_entries_user_date"),
        CheckConstraint("mood BETWEEN 1 AND 5", name="ck_journal_entries_mood_range"),
        CheckConstraint("energy_level BETWEEN 1 AND 5", name="ck_journal_entries_energy_range"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    entry_date: Mapped[date_] = mapped_column(Date, index=True)
    mood: Mapped[int | None] = mapped_column(Integer, default=None)
    energy_level: Mapped[int | None] = mapped_column(Integer, default=None)
    morning_plan: Mapped[str | None] = mapped_column(Text, default=None)
    evening_reflection: Mapped[str | None] = mapped_column(Text, default=None)
    notes: Mapped[str | None] = mapped_column(Text, default=None)
