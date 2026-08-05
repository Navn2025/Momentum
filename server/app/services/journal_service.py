import uuid
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.journal_entry import JournalEntry
from app.repositories.journal_entry_repository import JournalEntryRepository
from app.schemas.journal import JournalEntryUpsert, WeeklySummary


class JournalService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.entries = JournalEntryRepository(db)

    def list_entries(self, user_id: uuid.UUID, start: date, end: date) -> list[JournalEntry]:
        return self.entries.list_in_range(user_id, start, end)

    def get_entry(self, user_id: uuid.UUID, entry_date: date) -> JournalEntry:
        entry = self.entries.get_for_date(user_id, entry_date)
        if entry is None:
            raise NotFoundError("No journal entry for that date.")
        return entry

    def upsert_entry(self, user_id: uuid.UUID, data: JournalEntryUpsert) -> JournalEntry:
        existing = self.entries.get_for_date(user_id, data.entry_date)
        if existing is not None:
            for field, value in data.model_dump(exclude={"entry_date"}).items():
                setattr(existing, field, value)
            return self.entries.update(existing)
        return self.entries.create(JournalEntry(user_id=user_id, **data.model_dump()))

    def delete_entry(self, user_id: uuid.UUID, entry_date: date) -> None:
        entry = self.get_entry(user_id, entry_date)
        self.entries.delete(entry)

    def weekly_summary(self, user_id: uuid.UUID, week_start: date) -> WeeklySummary:
        week_end = week_start + timedelta(days=6)
        entries = self.list_entries(user_id, week_start, week_end)

        moods = [e.mood for e in entries if e.mood is not None]
        energies = [e.energy_level for e in entries if e.energy_level is not None]

        return WeeklySummary(
            week_start=week_start,
            week_end=week_end,
            days_logged=len(entries),
            average_mood=round(sum(moods) / len(moods), 1) if moods else None,
            average_energy=round(sum(energies) / len(energies), 1) if energies else None,
            entries=entries,
        )
