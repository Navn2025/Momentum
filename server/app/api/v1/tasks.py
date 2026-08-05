import uuid
from typing import Literal

from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.task import (
    SubTaskCreate,
    SubTaskRead,
    SubTaskUpdate,
    TaskAttachmentRead,
    TaskCreate,
    TaskLabelCreate,
    TaskLabelRead,
    TaskListResponse,
    TaskRead,
    TaskUpdate,
)
from app.services.task_service import TaskService
from app.utils.file_storage import delete_upload, save_upload

router = APIRouter(tags=["tasks"])


@router.get("", response_model=TaskListResponse)
def list_tasks(
    status_: Literal["todo", "in_progress", "done", "archived"] | None = Query(default=None, alias="status"),
    priority: Literal["low", "medium", "high", "urgent"] | None = None,
    category: str | None = None,
    label_id: uuid.UUID | None = None,
    search: str | None = None,
    sort_by: str = "created_at",
    sort_dir: Literal["asc", "desc"] = "desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskListResponse:
    tasks, total = TaskService(db).list_tasks(
        current_user.id,
        status=status_,
        priority=priority,
        category=category,
        label_id=label_id,
        search=search,
        sort_by=sort_by,
        sort_dir=sort_dir,
        offset=(page - 1) * page_size,
        limit=page_size,
    )
    return TaskListResponse(
        items=[TaskRead.model_validate(t) for t in tasks], total=total, page=page, page_size=page_size
    )


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(
    data: TaskCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> TaskRead:
    task = TaskService(db).create_task(current_user.id, data)
    db.flush()
    db.refresh(task)
    return TaskRead.model_validate(task)


@router.get("/labels", response_model=list[TaskLabelRead])
def list_labels(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> list[TaskLabelRead]:
    return [TaskLabelRead.model_validate(label) for label in TaskService(db).list_labels(current_user.id)]


@router.post("/labels", response_model=TaskLabelRead, status_code=status.HTTP_201_CREATED)
def create_label(
    data: TaskLabelCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> TaskLabelRead:
    label = TaskService(db).create_label(current_user.id, data)
    return TaskLabelRead.model_validate(label)


@router.delete("/labels/{label_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_label(
    label_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    TaskService(db).delete_label(current_user.id, label_id)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> TaskRead:
    return TaskRead.model_validate(TaskService(db).get_task(current_user.id, task_id))


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: uuid.UUID,
    data: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskRead:
    task = TaskService(db).update_task(current_user.id, task_id, data)
    db.flush()
    db.refresh(task)
    return TaskRead.model_validate(task)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    TaskService(db).delete_task(current_user.id, task_id)


@router.post("/{task_id}/subtasks", response_model=SubTaskRead, status_code=status.HTTP_201_CREATED)
def add_subtask(
    task_id: uuid.UUID,
    data: SubTaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubTaskRead:
    subtask = TaskService(db).add_subtask(current_user.id, task_id, data)
    return SubTaskRead.model_validate(subtask)


@router.patch("/{task_id}/subtasks/{subtask_id}", response_model=SubTaskRead)
def update_subtask(
    task_id: uuid.UUID,
    subtask_id: uuid.UUID,
    data: SubTaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SubTaskRead:
    subtask = TaskService(db).update_subtask(current_user.id, task_id, subtask_id, data)
    return SubTaskRead.model_validate(subtask)


@router.delete("/{task_id}/subtasks/{subtask_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subtask(
    task_id: uuid.UUID,
    subtask_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    TaskService(db).delete_subtask(current_user.id, task_id, subtask_id)


@router.post("/{task_id}/attachments", response_model=TaskAttachmentRead, status_code=status.HTTP_201_CREATED)
async def upload_attachment(
    task_id: uuid.UUID,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TaskAttachmentRead:
    service = TaskService(db)
    service.get_task(current_user.id, task_id)  # ownership check
    file_url, file_size, content_type, file_name = await save_upload(current_user.id, task_id, file)
    attachment = service.add_attachment(task_id, file_name, file_url, file_size, content_type)
    db.flush()
    db.refresh(attachment)
    return TaskAttachmentRead.model_validate(attachment)


@router.delete("/{task_id}/attachments/{attachment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attachment(
    task_id: uuid.UUID,
    attachment_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    attachment = TaskService(db).delete_attachment(current_user.id, task_id, attachment_id)
    delete_upload(attachment.file_url)
