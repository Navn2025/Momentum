from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import TimestampedBase
from app.models.task_label_link import task_label_links

if TYPE_CHECKING:
    from app.models.task import Task


class TaskLabel(TimestampedBase):
    """A reusable, user-scoped tag (e.g. "Work", "Urgent") attachable to many tasks."""

    __tablename__ = "task_labels"
    __table_args__ = (UniqueConstraint("user_id", "name", name="uq_task_labels_user_name"),)

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(50))
    color: Mapped[str] = mapped_column(String(7), default="#6b7280", server_default="#6b7280")

    tasks: Mapped[list["Task"]] = relationship(secondary=task_label_links, back_populates="labels")
