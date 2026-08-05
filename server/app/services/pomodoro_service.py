import uuid
from datetime import date, datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.pomodoro_session import PomodoroSession
from app.repositories.pomodoro_session_repository import PomodoroSessionRepository
from app.schemas.pomodoro import PomodoroSessionCreate, PomodoroStats, StatsPeriod
from app.utils.timezones import day_bounds_in_timezone


class PomodoroService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.sessions = PomodoroSessionRepository(db)

    def start_session(self, user_id: uuid.UUID, data: PomodoroSessionCreate) -> PomodoroSession:
        return self.sessions.create(
            PomodoroSession(
                user_id=user_id,
                task_id=data.task_id,
                session_type=data.session_type,
                planned_minutes=data.planned_minutes,
                started_at=datetime.now(timezone.utc),
            )
        )

    def finish_session(
        self, user_id: uuid.UUID, session_id: uuid.UUID, *, completed: bool, actual_minutes: int | None = None
    ) -> PomodoroSession:
        session = self.sessions.get_for_user(session_id, user_id)
        if session is None:
            raise NotFoundError("Pomodoro session not found.")
        if session.completed_at is not None:
            raise ConflictError("This session has already ended.")

        now = datetime.now(timezone.utc)
        session.completed_at = now
        session.is_completed = completed
        session.actual_minutes = (
            actual_minutes
            if actual_minutes is not None
            else max(1, round((now - session.started_at).total_seconds() / 60))
        )
        return self.sessions.update(session)

    def list_sessions(self, user_id: uuid.UUID, start: datetime, end: datetime) -> list[PomodoroSession]:
        return self.sessions.list_for_user(user_id, start=start, end=end)

    def stats(self, user_id: uuid.UUID, period: StatsPeriod, today: date, tz_name: str) -> PomodoroStats:
        if period == "daily":
            range_start_day = today
        elif period == "weekly":
            range_start_day = today - timedelta(days=6)
        else:
            range_start_day = today - timedelta(days=29)

        start, _ = day_bounds_in_timezone(tz_name, range_start_day)
        _, end = day_bounds_in_timezone(tz_name, today)
        sessions = self.list_sessions(user_id, start, end)

        completed_focus = [s for s in sessions if s.session_type == "focus" and s.is_completed]
        breaks = [s for s in sessions if s.session_type != "focus" and s.actual_minutes]

        return PomodoroStats(
            period=period,
            focus_sessions_completed=len(completed_focus),
            focus_minutes=sum(s.actual_minutes or 0 for s in completed_focus),
            break_minutes=sum(s.actual_minutes or 0 for s in breaks),
        )
