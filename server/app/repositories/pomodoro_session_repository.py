import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.pomodoro_session import PomodoroSession
from app.repositories.base import BaseRepository


class PomodoroSessionRepository(BaseRepository[PomodoroSession]):
    def __init__(self, db: Session) -> None:
        super().__init__(PomodoroSession, db)

    def get_for_user(self, session_id: uuid.UUID, user_id: uuid.UUID) -> PomodoroSession | None:
        stmt = select(PomodoroSession).where(
            PomodoroSession.id == session_id, PomodoroSession.user_id == user_id
        )
        return self.db.scalars(stmt).first()

    def list_for_user(
        self, user_id: uuid.UUID, *, start: datetime, end: datetime
    ) -> list[PomodoroSession]:
        stmt = (
            select(PomodoroSession)
            .where(
                PomodoroSession.user_id == user_id,
                PomodoroSession.started_at >= start,
                PomodoroSession.started_at <= end,
            )
            .order_by(PomodoroSession.started_at.desc())
        )
        return list(self.db.scalars(stmt).all())
