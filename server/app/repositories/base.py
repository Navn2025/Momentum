import uuid
from typing import Generic, TypeVar

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.base import TimestampedBase

ModelType = TypeVar("ModelType", bound=TimestampedBase)


class BaseRepository(Generic[ModelType]):
    """Generic data-access layer for a single ORM model.

    Feature repositories (TaskRepository, HabitRepository, ...) subclass this
    for the common CRUD paths and add feature-specific queries on top. Keeping
    query logic here — rather than inline in services — is what lets the AI
    tool layer (Phase 4) reuse the exact same data access as the REST API.
    """

    def __init__(self, model: type[ModelType], db: Session) -> None:
        self.model = model
        self.db = db

    def get(self, id_: uuid.UUID) -> ModelType | None:
        return self.db.get(self.model, id_)

    def list(self, *, offset: int = 0, limit: int = 50) -> list[ModelType]:
        stmt = select(self.model).offset(offset).limit(limit)
        return list(self.db.scalars(stmt).all())

    def create(self, obj: ModelType) -> ModelType:
        self.db.add(obj)
        self.db.flush()
        return obj

    def update(self, obj: ModelType) -> ModelType:
        self.db.flush()
        return obj

    def delete(self, obj: ModelType) -> None:
        self.db.delete(obj)
        self.db.flush()
