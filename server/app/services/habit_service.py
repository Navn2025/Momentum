import uuid
from datetime import date

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.repositories.habit_log_repository import HabitLogRepository
from app.repositories.habit_repository import HabitRepository
from app.schemas.habit import HabitCreate, HabitLogCreate, HabitRead, HabitStats, HabitUpdate
from app.utils.habit_stats import compute_habit_stats


def habit_to_read(habit: Habit, stats: HabitStats, today: date) -> HabitRead:
    return HabitRead(
        id=habit.id,
        title=habit.title,
        description=habit.description,
        category=habit.category,
        color=habit.color,
        frequency=habit.frequency,
        target_per_period=habit.target_per_period,
        is_archived=habit.is_archived,
        created_at=habit.created_at,
        stats=stats,
        logged_today=any(log.log_date == today for log in habit.logs),
    )


class HabitService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.habits = HabitRepository(db)
        self.habit_logs = HabitLogRepository(db)

    def list_habits(
        self, user_id: uuid.UUID, today: date, *, include_archived: bool = False
    ) -> list[tuple[Habit, HabitStats]]:
        habits = self.habits.list_for_user(user_id, include_archived=include_archived)
        return [(habit, self._stats_for(habit, today)) for habit in habits]

    def get_habit(self, user_id: uuid.UUID, habit_id: uuid.UUID, today: date) -> tuple[Habit, HabitStats]:
        habit = self.habits.get_for_user(habit_id, user_id)
        if habit is None:
            raise NotFoundError("Habit not found.")
        return habit, self._stats_for(habit, today)

    def create_habit(self, user_id: uuid.UUID, data: HabitCreate, today: date) -> tuple[Habit, HabitStats]:
        habit = self.habits.create(Habit(user_id=user_id, **data.model_dump()))
        return habit, self._stats_for(habit, today)

    def update_habit(
        self, user_id: uuid.UUID, habit_id: uuid.UUID, data: HabitUpdate, today: date
    ) -> tuple[Habit, HabitStats]:
        habit, _ = self.get_habit(user_id, habit_id, today)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(habit, field, value)
        habit = self.habits.update(habit)
        return habit, self._stats_for(habit, today)

    def delete_habit(self, user_id: uuid.UUID, habit_id: uuid.UUID, today: date) -> None:
        habit, _ = self.get_habit(user_id, habit_id, today)
        self.habits.delete(habit)

    def log_habit(self, user_id: uuid.UUID, habit_id: uuid.UUID, data: HabitLogCreate, today: date) -> HabitLog:
        habit, _ = self.get_habit(user_id, habit_id, today)
        existing = self.habit_logs.get_for_habit_date(habit.id, data.log_date)
        if existing is not None:
            existing.count = data.count
            existing.note = data.note
            return self.habit_logs.update(existing)
        return self.habit_logs.create(
            HabitLog(
                habit_id=habit.id, user_id=user_id, log_date=data.log_date, count=data.count, note=data.note
            )
        )

    def unlog_habit(self, user_id: uuid.UUID, habit_id: uuid.UUID, log_date: date, today: date) -> None:
        self.get_habit(user_id, habit_id, today)
        self.habit_logs.delete_for_habit_date(habit_id, log_date)

    def heatmap(self, user_id: uuid.UUID, start: date, end: date) -> list[dict]:
        logs = self.habit_logs.heatmap_for_user(user_id, start, end)
        totals: dict[date, int] = {}
        for log in logs:
            totals[log.log_date] = totals.get(log.log_date, 0) + log.count
        return [{"date": d, "count": c} for d, c in sorted(totals.items())]

    def _stats_for(self, habit: Habit, today: date) -> HabitStats:
        log_dates = [log.log_date for log in habit.logs]
        since = habit.created_at.date()
        stats = compute_habit_stats(log_dates, habit.frequency, habit.target_per_period, since, today)
        return HabitStats(**stats)
