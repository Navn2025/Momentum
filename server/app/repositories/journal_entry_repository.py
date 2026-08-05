import uuid
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.journal_entry import JournalEntry
from app.repositories.base import BaseRepository


class JournalEntryRepository(BaseRepository[JournalEntry]):
    def __init__(self, db: Session) -> None:
        super().__init__(JournalEntry, db)

    def get_for_date(self, user_id: uuid.UUID, entry_date: date) -> JournalEntry | None:
        stmt = select(JournalEntry).where(
            JournalEntry.user_id == user_id, JournalEntry.entry_date == entry_date
        )
        return self.db.scalars(stmt).first()

    def list_in_range(self, user_id: uuid.UUID, start: date, end: date) -> list[JournalEntry]:
        stmt = (
            select(JournalEntry)
            .where(
                JournalEntry.user_id == user_id,
                JournalEntry.entry_date >= start,
                JournalEntry.entry_date <= end,
            )
            .order_by(JournalEntry.entry_date)
        )
        return list(self.db.scalars(stmt).all())
