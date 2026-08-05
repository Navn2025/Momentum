import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TaskStatus = Literal["todo", "in_progress", "done", "archived"]
TaskPriority = Literal["low", "medium", "high", "urgent"]
RecurrenceRule = Literal["none", "daily", "weekly", "monthly"]


class TaskLabelRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    color: str


class TaskLabelCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    color: str = Field(default="#6b7280", pattern=r"^#[0-9a-fA-F]{6}$")


class SubTaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    is_completed: bool
    position: int


class SubTaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)


class SubTaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    is_completed: bool | None = None
    position: int | None = None


class TaskAttachmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    file_name: str
    file_url: str
    file_size: int
    content_type: str
    created_at: datetime


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    notes: str | None = None
    category: str | None = Field(default=None, max_length=100)
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    estimated_minutes: int | None = Field(default=None, ge=0)
    deadline: datetime | None = None
    recurrence_rule: RecurrenceRule = "none"
    label_ids: list[uuid.UUID] = Field(default_factory=list)


class TaskUpdate(BaseModel):
    """PATCH /tasks/{id} — every field optional, only provided ones are applied."""

    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    notes: str | None = None
    category: str | None = Field(default=None, max_length=100)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    estimated_minutes: int | None = Field(default=None, ge=0)
    actual_minutes: int | None = Field(default=None, ge=0)
    deadline: datetime | None = None
    recurrence_rule: RecurrenceRule | None = None
    position: int | None = None
    label_ids: list[uuid.UUID] | None = None


class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    notes: str | None
    category: str | None
    status: TaskStatus
    priority: TaskPriority
    estimated_minutes: int | None
    actual_minutes: int | None
    deadline: datetime | None
    completed_at: datetime | None
    recurrence_rule: RecurrenceRule
    position: int
    created_at: datetime
    updated_at: datetime
    subtasks: list[SubTaskRead] = Field(default_factory=list)
    labels: list[TaskLabelRead] = Field(default_factory=list)
    attachments: list[TaskAttachmentRead] = Field(default_factory=list)


class TaskListResponse(BaseModel):
    items: list[TaskRead]
    total: int
    page: int
    page_size: int
