import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.goal import Goal
from app.repositories.base import BaseRepository


class GoalRepository(BaseRepository[Goal]):
    def __init__(self, db: Session) -> None:
        super().__init__(Goal, db)

    def get_for_user(self, goal_id: uuid.UUID, user_id: uuid.UUID) -> Goal | None:
        stmt = (
            select(Goal)
            .where(Goal.id == goal_id, Goal.user_id == user_id)
            .options(selectinload(Goal.milestones))
        )
        return self.db.scalars(stmt).first()

    def list_for_user(self, user_id: uuid.UUID, *, status: str | None = None) -> list[Goal]:
        stmt = select(Goal).where(Goal.user_id == user_id).options(selectinload(Goal.milestones))
        if status:
            stmt = stmt.where(Goal.status == status)
        stmt = stmt.order_by(Goal.created_at.desc())
        return list(self.db.scalars(stmt).all())
