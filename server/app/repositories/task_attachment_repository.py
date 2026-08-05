import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.task_attachment import TaskAttachment
from app.repositories.base import BaseRepository


class TaskAttachmentRepository(BaseRepository[TaskAttachment]):
    def __init__(self, db: Session) -> None:
        super().__init__(TaskAttachment, db)

    def get_for_task(self, attachment_id: uuid.UUID, task_id: uuid.UUID) -> TaskAttachment | None:
        stmt = select(TaskAttachment).where(
            TaskAttachment.id == attachment_id, TaskAttachment.task_id == task_id
        )
        return self.db.scalars(stmt).first()
