import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.notification import Notification
from app.repositories.notification_repository import NotificationRepository
from app.schemas.notification import NotificationListResponse, NotificationRead, NotificationType


class NotificationService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.notifications = NotificationRepository(db)

    def list_notifications(
        self, user_id: uuid.UUID, *, unread_only: bool = False, limit: int = 50
    ) -> NotificationListResponse:
        items = self.notifications.list_for_user(user_id, unread_only=unread_only, limit=limit)
        return NotificationListResponse(
            items=[NotificationRead.model_validate(n) for n in items],
            unread_count=self.notifications.unread_count(user_id),
        )

    def mark_read(self, user_id: uuid.UUID, notification_id: uuid.UUID) -> Notification:
        notification = self.notifications.get_for_user(notification_id, user_id)
        if notification is None:
            raise NotFoundError("Notification not found.")
        notification.is_read = True
        return self.notifications.update(notification)

    def mark_all_read(self, user_id: uuid.UUID) -> None:
        self.notifications.mark_all_read(user_id)

    def delete_notification(self, user_id: uuid.UUID, notification_id: uuid.UUID) -> None:
        notification = self.notifications.get_for_user(notification_id, user_id)
        if notification is None:
            raise NotFoundError("Notification not found.")
        self.notifications.delete(notification)

    def create(
        self,
        user_id: uuid.UUID,
        type_: NotificationType,
        title: str,
        message: str,
        link: str | None = None,
        related_id: uuid.UUID | None = None,
    ) -> Notification:
        """The single write path every notification producer goes through —
        called directly for event-driven notifications (e.g. an achievement
        unlocking) and from the scheduled reminder jobs in app/jobs/
        (deadlines, habit/goal reminders, weekly summaries)."""
        return self.notifications.create(
            Notification(
                user_id=user_id, type=type_, title=title, message=message, link=link, related_id=related_id
            )
        )
