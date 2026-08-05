import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

GoalType = Literal["long_term", "short_term"]
GoalStatus = Literal["active", "completed", "abandoned"]


class GoalMilestoneCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    target_date: date | None = None


class GoalMilestoneUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    target_date: date | None = None
    is_completed: bool | None = None
    position: int | None = None


class GoalMilestoneRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    target_date: date | None
    is_completed: bool
    completed_at: datetime | None
    position: int


class GoalCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    goal_type: GoalType = "short_term"
    start_date: date | None = None
    target_date: date | None = None


class GoalUpdate(BaseModel):
    """PATCH /goals/{id} — every field optional, only provided ones are applied."""

    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    category: str | None = Field(default=None, max_length=100)
    goal_type: GoalType | None = None
    status: GoalStatus | None = None
    start_date: date | None = None
    target_date: date | None = None
    manual_progress_percent: int | None = Field(default=None, ge=0, le=100)


class GoalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    category: str | None
    goal_type: GoalType
    status: GoalStatus
    start_date: date
    target_date: date | None
    progress_percent: int
    completed_at: datetime | None
    created_at: datetime
    milestones: list[GoalMilestoneRead] = Field(default_factory=list)
