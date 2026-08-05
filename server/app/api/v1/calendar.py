from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.calendar import CalendarEvent
from app.services.calendar_service import CalendarService

router = APIRouter(tags=["calendar"])


@router.get("/events", response_model=list[CalendarEvent])
def list_events(
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[CalendarEvent]:
    today = date.today()
    start = start or today.replace(day=1)
    end = end or (start + timedelta(days=40))
    return CalendarService(db).list_events(current_user.id, start, end)
