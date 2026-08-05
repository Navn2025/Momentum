import uuid
from datetime import datetime, timezone

from dateutil.relativedelta import relativedelta
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationAppError
from app.models.subtask import SubTask
from app.models.task import Task
from app.models.task_attachment import TaskAttachment
from app.models.task_label import TaskLabel
from app.repositories.subtask_repository import SubTaskRepository
from app.repositories.task_attachment_repository import TaskAttachmentRepository
from app.repositories.task_label_repository import TaskLabelRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.task import SubTaskCreate, SubTaskUpdate, TaskCreate, TaskLabelCreate, TaskUpdate

RECURRENCE_DELTAS = {
    "daily": relativedelta(days=1),
    "weekly": relativedelta(weeks=1),
    "monthly": relativedelta(months=1),
}


class TaskService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.tasks = TaskRepository(db)
        self.subtasks = SubTaskRepository(db)
        self.labels = TaskLabelRepository(db)
        self.attachments = TaskAttachmentRepository(db)

    # -- Tasks ---------------------------------------------------------

    def get_task(self, user_id: uuid.UUID, task_id: uuid.UUID) -> Task:
        task = self.tasks.get_for_user(task_id, user_id)
        if task is None:
            raise NotFoundError("Task not found.")
        return task

    def list_tasks(self, user_id: uuid.UUID, **filters) -> tuple[list[Task], int]:
        return self.tasks.list_for_user(user_id, **filters)

    def create_task(self, user_id: uuid.UUID, data: TaskCreate) -> Task:
        payload = data.model_dump(exclude={"label_ids"})
        task = Task(user_id=user_id, **payload)
        if data.label_ids:
            task.labels = self._resolve_labels(user_id, data.label_ids)
        return self.tasks.create(task)

    def update_task(self, user_id: uuid.UUID, task_id: uuid.UUID, data: TaskUpdate) -> Task:
        task = self.get_task(user_id, task_id)
        updates = data.model_dump(exclude_unset=True, exclude={"label_ids"})

        was_done = task.status == "done"
        for field, value in updates.items():
            setattr(task, field, value)

        if task.status == "done" and not was_done:
            task.completed_at = datetime.now(timezone.utc)
            self._maybe_spawn_next_occurrence(user_id, task)
        elif task.status != "done":
            task.completed_at = None

        if data.label_ids is not None:
            task.labels = self._resolve_labels(user_id, data.label_ids)

        return self.tasks.update(task)

    def delete_task(self, user_id: uuid.UUID, task_id: uuid.UUID) -> None:
        task = self.get_task(user_id, task_id)
        self.tasks.delete(task)

    def _maybe_spawn_next_occurrence(self, user_id: uuid.UUID, completed_task: Task) -> None:
        delta = RECURRENCE_DELTAS.get(completed_task.recurrence_rule)
        if delta is None:
            return

        base = completed_task.deadline or datetime.now(timezone.utc)
        next_task = Task(
            user_id=user_id,
            title=completed_task.title,
            description=completed_task.description,
            notes=completed_task.notes,
            category=completed_task.category,
            status="todo",
            priority=completed_task.priority,
            estimated_minutes=completed_task.estimated_minutes,
            deadline=base + delta,
            recurrence_rule=completed_task.recurrence_rule,
        )
        next_task.labels = list(completed_task.labels)
        self.tasks.create(next_task)

    def _resolve_labels(self, user_id: uuid.UUID, label_ids: list[uuid.UUID]) -> list[TaskLabel]:
        resolved = []
        for label_id in label_ids:
            label = self.labels.get_for_user(label_id, user_id)
            if label is None:
                raise NotFoundError(f"Label {label_id} not found.")
            resolved.append(label)
        return resolved

    # -- Subtasks --------------------------------------------------------

    def add_subtask(self, user_id: uuid.UUID, task_id: uuid.UUID, data: SubTaskCreate) -> SubTask:
        task = self.get_task(user_id, task_id)
        position = len(task.subtasks)
        return self.subtasks.create(SubTask(task_id=task.id, title=data.title, position=position))

    def update_subtask(
        self, user_id: uuid.UUID, task_id: uuid.UUID, subtask_id: uuid.UUID, data: SubTaskUpdate
    ) -> SubTask:
        self.get_task(user_id, task_id)
        subtask = self.subtasks.get_for_task(subtask_id, task_id)
        if subtask is None:
            raise NotFoundError("Subtask not found.")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(subtask, field, value)
        return self.subtasks.update(subtask)

    def delete_subtask(self, user_id: uuid.UUID, task_id: uuid.UUID, subtask_id: uuid.UUID) -> None:
        self.get_task(user_id, task_id)
        subtask = self.subtasks.get_for_task(subtask_id, task_id)
        if subtask is None:
            raise NotFoundError("Subtask not found.")
        self.subtasks.delete(subtask)

    # -- Labels ------------------------------------------------------------

    def list_labels(self, user_id: uuid.UUID) -> list[TaskLabel]:
        return self.labels.list_for_user(user_id)

    def create_label(self, user_id: uuid.UUID, data: TaskLabelCreate) -> TaskLabel:
        if self.labels.get_by_name(user_id, data.name) is not None:
            raise ConflictError(f"Label '{data.name}' already exists.")
        return self.labels.create(TaskLabel(user_id=user_id, name=data.name, color=data.color))

    def delete_label(self, user_id: uuid.UUID, label_id: uuid.UUID) -> None:
        label = self.labels.get_for_user(label_id, user_id)
        if label is None:
            raise NotFoundError("Label not found.")
        self.labels.delete(label)

    # -- Attachments ---------------------------------------------------

    def list_attachments(self, user_id: uuid.UUID, task_id: uuid.UUID) -> list[TaskAttachment]:
        task = self.get_task(user_id, task_id)
        return task.attachments

    def add_attachment(
        self, task_id: uuid.UUID, file_name: str, file_url: str, file_size: int, content_type: str
    ) -> TaskAttachment:
        if file_size <= 0:
            raise ValidationAppError("Uploaded file is empty.")

        return self.attachments.create(
            TaskAttachment(
                task_id=task_id,
                file_name=file_name,
                file_url=file_url,
                file_size=file_size,
                content_type=content_type,
            )
        )

    def delete_attachment(
        self, user_id: uuid.UUID, task_id: uuid.UUID, attachment_id: uuid.UUID
    ) -> TaskAttachment:
        self.get_task(user_id, task_id)
        attachment = self.attachments.get_for_task(attachment_id, task_id)
        if attachment is None:
            raise NotFoundError("Attachment not found.")
        self.attachments.delete(attachment)
        return attachment
