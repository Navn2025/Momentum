import uuid

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.task import Task
from app.models.task_label import TaskLabel
from app.repositories.base import BaseRepository

SORTABLE_FIELDS = {
    "created_at": Task.created_at,
    "updated_at": Task.updated_at,
    "deadline": Task.deadline,
    "priority": Task.priority,
    "title": Task.title,
    "position": Task.position,
}


class TaskRepository(BaseRepository[Task]):
    def __init__(self, db: Session) -> None:
        super().__init__(Task, db)

    def _eager(self, stmt):
        return stmt.options(
            selectinload(Task.subtasks), selectinload(Task.labels), selectinload(Task.attachments)
        )

    def get_for_user(self, task_id: uuid.UUID, user_id: uuid.UUID) -> Task | None:
        stmt = self._eager(select(Task).where(Task.id == task_id, Task.user_id == user_id))
        return self.db.scalars(stmt).first()

    def list_for_user(
        self,
        user_id: uuid.UUID,
        *,
        status: str | None = None,
        priority: str | None = None,
        category: str | None = None,
        label_id: uuid.UUID | None = None,
        search: str | None = None,
        sort_by: str = "created_at",
        sort_dir: str = "desc",
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[list[Task], int]:
        filters = [Task.user_id == user_id]
        if status:
            filters.append(Task.status == status)
        if priority:
            filters.append(Task.priority == priority)
        if category:
            filters.append(Task.category == category)
        if label_id:
            filters.append(Task.labels.any(TaskLabel.id == label_id))
        if search:
            like = f"%{search}%"
            filters.append(or_(Task.title.ilike(like), Task.description.ilike(like)))

        count_stmt = select(func.count()).select_from(Task).where(*filters)
        total = self.db.scalar(count_stmt) or 0

        sort_column = SORTABLE_FIELDS.get(sort_by, Task.created_at)
        order = sort_column.asc() if sort_dir == "asc" else sort_column.desc()

        stmt = self._eager(
            select(Task).where(*filters).order_by(order).offset(offset).limit(limit)
        )
        tasks = list(self.db.scalars(stmt).all())
        return tasks, total
