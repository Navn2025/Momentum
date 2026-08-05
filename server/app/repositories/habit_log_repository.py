import uuid
from datetime import date

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models.habit_log import HabitLog
from app.repositories.base import BaseRepository


class HabitLogRepository(BaseRepository[HabitLog]):
    def __init__(self, db: Session) -> None:
        super().__init__(HabitLog, db)

    def get_for_habit_date(self, habit_id: uuid.UUID, log_date: date) -> HabitLog | None:
        stmt = select(HabitLog).where(HabitLog.habit_id == habit_id, HabitLog.log_date == log_date)
        return self.db.scalars(stmt).first()

    def delete_for_habit_date(self, habit_id: uuid.UUID, log_date: date) -> None:
        self.db.execute(delete(HabitLog).where(HabitLog.habit_id == habit_id, HabitLog.log_date == log_date))
        self.db.flush()

    def heatmap_for_user(self, user_id: uuid.UUID, start: date, end: date) -> list[HabitLog]:
        stmt = select(HabitLog).where(
            HabitLog.user_id == user_id, HabitLog.log_date >= start, HabitLog.log_date <= end
        )
        return list(self.db.scalars(stmt).all())
