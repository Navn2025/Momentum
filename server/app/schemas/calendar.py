import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel

CalendarEventType = Literal["task", "habit", "goal_milestone"]


class CalendarEvent(BaseModel):
    id: uuid.UUID
    type: CalendarEventType
    title: str
    date: date
    color: str | None = None
    status: str | None = None
    priority: str | None = None
