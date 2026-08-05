import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.pomodoro import PomodoroSessionCreate, PomodoroSessionRead, PomodoroStats, StatsPeriod
from app.services.pomodoro_service import PomodoroService
from app.utils.timezones import today_in_timezone

router = APIRouter(tags=["pomodoro"])


@router.post("/sessions", response_model=PomodoroSessionRead, status_code=status.HTTP_201_CREATED)
def start_session(
    data: PomodoroSessionCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> PomodoroSessionRead:
    session = PomodoroService(db).start_session(current_user.id, data)
    db.flush()
    db.refresh(session)
    return PomodoroSessionRead.model_validate(session)


@router.post("/sessions/{session_id}/complete", response_model=PomodoroSessionRead)
def complete_session(
    session_id: uuid.UUID,
    actual_minutes: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PomodoroSessionRead:
    session = PomodoroService(db).finish_session(
        current_user.id, session_id, completed=True, actual_minutes=actual_minutes
    )
    db.flush()
    db.refresh(session)
    return PomodoroSessionRead.model_validate(session)


@router.post("/sessions/{session_id}/cancel", response_model=PomodoroSessionRead)
def cancel_session(
    session_id: uuid.UUID,
    actual_minutes: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PomodoroSessionRead:
    session = PomodoroService(db).finish_session(
        current_user.id, session_id, completed=False, actual_minutes=actual_minutes
    )
    db.flush()
    db.refresh(session)
    return PomodoroSessionRead.model_validate(session)


@router.get("/sessions", response_model=list[PomodoroSessionRead])
def list_sessions(
    start: datetime | None = Query(default=None),
    end: datetime | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PomodoroSessionRead]:
    end = end or datetime.now(timezone.utc)
    start = start or (end - timedelta(days=7))
    sessions = PomodoroService(db).list_sessions(current_user.id, start, end)
    return [PomodoroSessionRead.model_validate(s) for s in sessions]


@router.get("/stats", response_model=PomodoroStats)
def get_stats(
    period: StatsPeriod = "daily",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PomodoroStats:
    today = today_in_timezone(current_user.timezone)
    return PomodoroService(db).stats(current_user.id, period, today, current_user.timezone)
