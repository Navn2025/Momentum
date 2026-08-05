import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.notification import NotificationListResponse, NotificationRead
from app.services.notification_service import NotificationService

router = APIRouter(tags=["notifications"])


@router.get("", response_model=NotificationListResponse)
def list_notifications(
    unread_only: bool = False,
    limit: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> NotificationListResponse:
    return NotificationService(db).list_notifications(current_user.id, unread_only=unread_only, limit=limit)


@router.post("/read-all", status_code=status.HTTP_204_NO_CONTENT)
def mark_all_read(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> None:
    NotificationService(db).mark_all_read(current_user.id)


@router.post("/{notification_id}/read", response_model=NotificationRead)
def mark_read(
    notification_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> NotificationRead:
    notification = NotificationService(db).mark_read(current_user.id, notification_id)
    return NotificationRead.model_validate(notification)


@router.delete("/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(
    notification_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    NotificationService(db).delete_notification(current_user.id, notification_id)
