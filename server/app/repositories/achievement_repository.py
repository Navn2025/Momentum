import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.achievement import Achievement
from app.repositories.base import BaseRepository


class AchievementRepository(BaseRepository[Achievement]):
    def __init__(self, db: Session) -> None:
        super().__init__(Achievement, db)

    def list_for_user(self, user_id: uuid.UUID) -> list[Achievement]:
        stmt = select(Achievement).where(Achievement.user_id == user_id)
        return list(self.db.scalars(stmt).all())
