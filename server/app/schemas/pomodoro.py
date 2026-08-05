import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

SessionType = Literal["focus", "short_break", "long_break"]
StatsPeriod = Literal["daily", "weekly", "monthly"]


class PomodoroSessionCreate(BaseModel):
    session_type: SessionType = "focus"
    planned_minutes: int = Field(default=25, ge=1, le=180)
    task_id: uuid.UUID | None = None


class PomodoroSessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    task_id: uuid.UUID | None
    session_type: SessionType
    planned_minutes: int
    actual_minutes: int | None
    started_at: datetime
    completed_at: datetime | None
    is_completed: bool


class PomodoroStats(BaseModel):
    period: StatsPeriod
    focus_sessions_completed: int
    focus_minutes: int
    break_minutes: int
