import uuid
from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.habit import HabitCreate, HabitLogCreate, HabitLogRead, HabitRead, HabitUpdate, HeatmapEntry
from app.services.habit_service import HabitService, habit_to_read
from app.utils.timezones import today_in_timezone

router = APIRouter(tags=["habits"])


@router.get("", response_model=list[HabitRead])
def list_habits(
    include_archived: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[HabitRead]:
    today = today_in_timezone(current_user.timezone)
    pairs = HabitService(db).list_habits(current_user.id, today, include_archived=include_archived)
    return [habit_to_read(habit, stats, today) for habit, stats in pairs]


@router.post("", response_model=HabitRead, status_code=status.HTTP_201_CREATED)
def create_habit(
    data: HabitCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> HabitRead:
    today = today_in_timezone(current_user.timezone)
    habit, stats = HabitService(db).create_habit(current_user.id, data, today)
    db.flush()
    return habit_to_read(habit, stats, today)


@router.get("/heatmap", response_model=list[HeatmapEntry])
def get_heatmap(
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[HeatmapEntry]:
    today = today_in_timezone(current_user.timezone)
    end = end or today
    start = start or (end - timedelta(days=364))
    entries = HabitService(db).heatmap(current_user.id, start, end)
    return [HeatmapEntry(**entry) for entry in entries]


@router.get("/{habit_id}", response_model=HabitRead)
def get_habit(
    habit_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> HabitRead:
    today = today_in_timezone(current_user.timezone)
    habit, stats = HabitService(db).get_habit(current_user.id, habit_id, today)
    return habit_to_read(habit, stats, today)


@router.patch("/{habit_id}", response_model=HabitRead)
def update_habit(
    habit_id: uuid.UUID,
    data: HabitUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitRead:
    today = today_in_timezone(current_user.timezone)
    habit, stats = HabitService(db).update_habit(current_user.id, habit_id, data, today)
    db.flush()
    return habit_to_read(habit, stats, today)


@router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(
    habit_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    today = today_in_timezone(current_user.timezone)
    HabitService(db).delete_habit(current_user.id, habit_id, today)


@router.post("/{habit_id}/logs", response_model=HabitLogRead, status_code=status.HTTP_201_CREATED)
def log_habit(
    habit_id: uuid.UUID,
    data: HabitLogCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitLogRead:
    today = today_in_timezone(current_user.timezone)
    log = HabitService(db).log_habit(current_user.id, habit_id, data, today)
    db.flush()
    db.refresh(log)
    return HabitLogRead.model_validate(log)


@router.delete("/{habit_id}/logs/{log_date}", status_code=status.HTTP_204_NO_CONTENT)
def unlog_habit(
    habit_id: uuid.UUID,
    log_date: date,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    today = today_in_timezone(current_user.timezone)
    HabitService(db).unlog_habit(current_user.id, habit_id, log_date, today)
