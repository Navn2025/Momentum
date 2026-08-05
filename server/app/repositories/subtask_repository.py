import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.subtask import SubTask
from app.repositories.base import BaseRepository


class SubTaskRepository(BaseRepository[SubTask]):
    def __init__(self, db: Session) -> None:
        super().__init__(SubTask, db)

    def get_for_task(self, subtask_id: uuid.UUID, task_id: uuid.UUID) -> SubTask | None:
        stmt = select(SubTask).where(SubTask.id == subtask_id, SubTask.task_id == task_id)
        return self.db.scalars(stmt).first()
