import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class JournalEntryUpsert(BaseModel):
    entry_date: date
    mood: int | None = Field(default=None, ge=1, le=5)
    energy_level: int | None = Field(default=None, ge=1, le=5)
    morning_plan: str | None = None
    evening_reflection: str | None = None
    notes: str | None = None


class JournalEntryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    entry_date: date
    mood: int | None
    energy_level: int | None
    morning_plan: str | None
    evening_reflection: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime


class WeeklySummary(BaseModel):
    week_start: date
    week_end: date
    days_logged: int
    average_mood: float | None
    average_energy: float | None
    entries: list[JournalEntryRead]
