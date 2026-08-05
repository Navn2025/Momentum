import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.habit import Habit
from app.repositories.base import BaseRepository


class HabitRepository(BaseRepository[Habit]):
    def __init__(self, db: Session) -> None:
        super().__init__(Habit, db)

    def get_for_user(self, habit_id: uuid.UUID, user_id: uuid.UUID) -> Habit | None:
        stmt = (
            select(Habit)
            .where(Habit.id == habit_id, Habit.user_id == user_id)
            .options(selectinload(Habit.logs))
        )
        return self.db.scalars(stmt).first()

    def list_for_user(self, user_id: uuid.UUID, *, include_archived: bool = False) -> list[Habit]:
        stmt = select(Habit).where(Habit.user_id == user_id).options(selectinload(Habit.logs))
        if not include_archived:
            stmt = stmt.where(Habit.is_archived.is_(False))
        stmt = stmt.order_by(Habit.created_at)
        return list(self.db.scalars(stmt).all())
