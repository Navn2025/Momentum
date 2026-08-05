import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task_label import TaskLabel
from app.repositories.base import BaseRepository


class TaskLabelRepository(BaseRepository[TaskLabel]):
    def __init__(self, db: Session) -> None:
        super().__init__(TaskLabel, db)

    def list_for_user(self, user_id: uuid.UUID) -> list[TaskLabel]:
        stmt = select(TaskLabel).where(TaskLabel.user_id == user_id).order_by(TaskLabel.name)
        return list(self.db.scalars(stmt).all())

    def get_for_user(self, label_id: uuid.UUID, user_id: uuid.UUID) -> TaskLabel | None:
        stmt = select(TaskLabel).where(TaskLabel.id == label_id, TaskLabel.user_id == user_id)
        return self.db.scalars(stmt).first()

    def get_by_name(self, user_id: uuid.UUID, name: str) -> TaskLabel | None:
        stmt = select(TaskLabel).where(TaskLabel.user_id == user_id, TaskLabel.name == name)
        return self.db.scalars(stmt).first()
