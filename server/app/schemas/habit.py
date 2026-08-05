import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

HabitFrequency = Literal["daily", "weekly", "monthly"]


class HabitCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    color: str = Field(default="#22c55e", pattern=r"^#[0-9a-fA-F]{6}$")
    frequency: HabitFrequency = "daily"
    target_per_period: int = Field(default=1, ge=1)


class HabitUpdate(BaseModel):
    """PATCH /habits/{id} — every field optional, only provided ones are applied."""

    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    color: str | None = Field(default=None, pattern=r"^#[0-9a-fA-F]{6}$")
    frequency: HabitFrequency | None = None
    target_per_period: int | None = Field(default=None, ge=1)
    is_archived: bool | None = None


class HabitStats(BaseModel):
    current_streak: int
    longest_streak: int
    completion_rate: float
    total_completions: int


class HabitRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    category: str | None
    color: str
    frequency: HabitFrequency
    target_per_period: int
    is_archived: bool
    created_at: datetime
    stats: HabitStats
    logged_today: bool


class HabitLogCreate(BaseModel):
    log_date: date
    count: int = Field(default=1, ge=1)
    note: str | None = None


class HabitLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    log_date: date
    count: int
    note: str | None


class HeatmapEntry(BaseModel):
    date: date
    count: int
