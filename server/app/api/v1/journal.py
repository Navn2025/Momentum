from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.journal import JournalEntryRead, JournalEntryUpsert, WeeklySummary
from app.services.journal_service import JournalService

router = APIRouter(tags=["journal"])


@router.get("/entries", response_model=list[JournalEntryRead])
def list_entries(
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[JournalEntryRead]:
    end = end or date.today()
    start = start or (end - timedelta(days=29))
    entries = JournalService(db).list_entries(current_user.id, start, end)
    return [JournalEntryRead.model_validate(e) for e in entries]


@router.get("/weekly-summary", response_model=WeeklySummary)
def weekly_summary(
    week_start: date | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WeeklySummary:
    today = date.today()
    start = week_start or (today - timedelta(days=today.weekday()))
    return JournalService(db).weekly_summary(current_user.id, start)


@router.get("/entries/{entry_date}", response_model=JournalEntryRead)
def get_entry(
    entry_date: date, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> JournalEntryRead:
    return JournalEntryRead.model_validate(JournalService(db).get_entry(current_user.id, entry_date))


@router.put("/entries", response_model=JournalEntryRead)
def upsert_entry(
    data: JournalEntryUpsert, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> JournalEntryRead:
    entry = JournalService(db).upsert_entry(current_user.id, data)
    db.flush()
    db.refresh(entry)
    return JournalEntryRead.model_validate(entry)


@router.delete("/entries/{entry_date}", status_code=status.HTTP_204_NO_CONTENT)
def delete_entry(
    entry_date: date, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    JournalService(db).delete_entry(current_user.id, entry_date)
