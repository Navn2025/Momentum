import uuid
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.goal import Goal
from app.models.pomodoro_session import PomodoroSession
from app.models.task import Task
from app.schemas.analytics import (
    AnalyticsOverview,
    AnalyticsPeriod,
    CategoryCount,
    DailyPoint,
    DashboardSummary,
    UpcomingDeadline,
)
from app.schemas.task import TaskRead
from app.services.goal_service import goal_to_read, progress_percent
from app.services.habit_service import HabitService, habit_to_read
from app.services.pomodoro_service import PomodoroService
from app.services.task_service import TaskService
from app.utils.productivity_score import compute_productivity_score

PERIOD_DAYS: dict[AnalyticsPeriod, int] = {"weekly": 6, "monthly": 29, "yearly": 364}


class AnalyticsService:
    def __init__(self, db: Session) -> None:
        self.db = db

    # -- Dashboard -----------------------------------------------------

    def dashboard_summary(self, user_id: uuid.UUID, today: date, tz_name: str) -> DashboardSummary:
        task_service = TaskService(self.db)
        habit_service = HabitService(self.db)
        pomodoro_service = PomodoroService(self.db)

        all_tasks, _ = task_service.list_tasks(user_id, limit=500)
        today_tasks = [
            t for t in all_tasks if t.deadline and t.deadline.date() == today and t.status not in ("done", "archived")
        ]
        upcoming = sorted(
            (
                t
                for t in all_tasks
                if t.deadline
                and t.status not in ("done", "archived")
                and today <= t.deadline.date() <= today + timedelta(days=7)
            ),
            key=lambda t: t.deadline,
        )[:5]

        habit_pairs = habit_service.list_habits(user_id, today)
        habit_stats = [s for _, s in habit_pairs]

        goals_stmt = (
            select(Goal)
            .where(Goal.user_id == user_id, Goal.status == "active")
            .options(selectinload(Goal.milestones))
            .order_by(Goal.target_date.is_(None), Goal.target_date)
            .limit(5)
        )
        goals = list(self.db.scalars(goals_stmt).all())

        pomodoro_today = pomodoro_service.stats(user_id, "daily", today, tz_name)
        current_streak = max((s.current_streak for s in habit_stats), default=0)

        task_completion_rate = self._task_completion_rate(user_id, today - timedelta(days=6), today)
        habit_completion_rate = (
            sum(s.completion_rate for s in habit_stats) / len(habit_stats) if habit_stats else 0.0
        )
        goal_progress_average = sum(progress_percent(g) for g in goals) / len(goals) if goals else 0.0

        score = compute_productivity_score(
            task_completion_rate=task_completion_rate,
            habit_completion_rate=habit_completion_rate,
            focus_minutes=pomodoro_today.focus_minutes,
            goal_progress_average=goal_progress_average,
        )

        return DashboardSummary(
            today_tasks=[TaskRead.model_validate(t) for t in today_tasks],
            today_habits=[habit_to_read(h, s, today) for h, s in habit_pairs],
            today_goals=[goal_to_read(g) for g in goals],
            upcoming_deadlines=[
                UpcomingDeadline(id=t.id, title=t.title, deadline=t.deadline.date(), priority=t.priority)
                for t in upcoming
            ],
            pomodoro_today=pomodoro_today,
            current_streak=current_streak,
            productivity_score=score,
        )

    # -- Analytics overview ----------------------------------------------

    def overview(self, user_id: uuid.UUID, period: AnalyticsPeriod, today: date) -> AnalyticsOverview:
        start = today - timedelta(days=PERIOD_DAYS[period])

        task_completion_rate = self._task_completion_rate(user_id, start, today)
        habit_completion_rate = self._habit_completion_rate(user_id, start, today)
        focus_minutes = self._focus_minutes(user_id, start, today)
        goal_progress_average = self._goal_progress_average(user_id)
        category_distribution = self._category_distribution(user_id, start, today)

        if period == "yearly":
            daily_series = self._monthly_series(user_id, start, today)
        else:
            daily_series = self._daily_series(user_id, start, today)

        score = compute_productivity_score(
            task_completion_rate=task_completion_rate,
            habit_completion_rate=habit_completion_rate,
            focus_minutes=focus_minutes,
            goal_progress_average=goal_progress_average,
            focus_target_minutes=120.0 * (PERIOD_DAYS[period] + 1),
        )

        return AnalyticsOverview(
            period=period,
            task_completion_rate=task_completion_rate,
            habit_completion_rate=habit_completion_rate,
            focus_hours=round(focus_minutes / 60, 1),
            goal_progress_average=round(goal_progress_average, 1),
            productivity_score=score,
            category_distribution=category_distribution,
            daily_series=daily_series,
        )

    # -- Helpers -----------------------------------------------------------

    def _task_completion_rate(self, user_id: uuid.UUID, start: date, end: date) -> float:
        relevant = select(Task).where(
            Task.user_id == user_id,
            (func.date(Task.deadline).between(start, end)) | (func.date(Task.completed_at).between(start, end)),
        )
        tasks = list(self.db.scalars(relevant).all())
        if not tasks:
            return 0.0
        completed = sum(1 for t in tasks if t.status == "done")
        return round(completed / len(tasks) * 100, 1)

    def _habit_completion_rate(self, user_id: uuid.UUID, start: date, end: date) -> float:
        pairs = HabitService(self.db).list_habits(user_id, end)
        if not pairs:
            return 0.0
        return round(sum(s.completion_rate for _, s in pairs) / len(pairs), 1)

    def _focus_minutes(self, user_id: uuid.UUID, start: date, end: date) -> float:
        stmt = select(func.coalesce(func.sum(PomodoroSession.actual_minutes), 0)).where(
            PomodoroSession.user_id == user_id,
            PomodoroSession.session_type == "focus",
            PomodoroSession.is_completed.is_(True),
            func.date(PomodoroSession.started_at).between(start, end),
        )
        return float(self.db.scalar(stmt) or 0)

    def _goal_progress_average(self, user_id: uuid.UUID) -> float:
        stmt = (
            select(Goal)
            .where(Goal.user_id == user_id, Goal.status == "active")
            .options(selectinload(Goal.milestones))
        )
        goals = list(self.db.scalars(stmt).all())
        if not goals:
            return 0.0
        return sum(progress_percent(g) for g in goals) / len(goals)

    def _category_distribution(self, user_id: uuid.UUID, start: date, end: date) -> list[CategoryCount]:
        category_expr = func.coalesce(Task.category, "Uncategorized")
        stmt = (
            select(category_expr, func.count())
            .where(Task.user_id == user_id, func.date(Task.created_at).between(start, end))
            .group_by(category_expr)
            .order_by(func.count().desc())
        )
        return [CategoryCount(category=category, count=count) for category, count in self.db.execute(stmt).all()]

    def _daily_series(self, user_id: uuid.UUID, start: date, end: date) -> list[DailyPoint]:
        task_day = func.date(Task.completed_at)
        tasks_stmt = (
            select(task_day, func.count())
            .where(Task.user_id == user_id, Task.status == "done", task_day.between(start, end))
            .group_by(task_day)
        )
        tasks_by_day = dict(self.db.execute(tasks_stmt).all())

        focus_day = func.date(PomodoroSession.started_at)
        focus_stmt = (
            select(focus_day, func.coalesce(func.sum(PomodoroSession.actual_minutes), 0))
            .where(
                PomodoroSession.user_id == user_id,
                PomodoroSession.session_type == "focus",
                PomodoroSession.is_completed.is_(True),
                focus_day.between(start, end),
            )
            .group_by(focus_day)
        )
        focus_by_day = dict(self.db.execute(focus_stmt).all())

        points: list[DailyPoint] = []
        cursor = start
        while cursor <= end:
            points.append(
                DailyPoint(
                    date=cursor,
                    tasks_completed=tasks_by_day.get(cursor, 0),
                    focus_minutes=int(focus_by_day.get(cursor, 0)),
                )
            )
            cursor += timedelta(days=1)
        return points

    def _monthly_series(self, user_id: uuid.UUID, start: date, end: date) -> list[DailyPoint]:
        task_month = func.date_trunc("month", Task.completed_at)
        tasks_stmt = (
            select(task_month, func.count())
            .where(
                Task.user_id == user_id,
                Task.status == "done",
                func.date(Task.completed_at).between(start, end),
            )
            .group_by(task_month)
        )
        tasks_by_month = {row[0].date(): row[1] for row in self.db.execute(tasks_stmt).all()}

        focus_month = func.date_trunc("month", PomodoroSession.started_at)
        focus_stmt = (
            select(focus_month, func.coalesce(func.sum(PomodoroSession.actual_minutes), 0))
            .where(
                PomodoroSession.user_id == user_id,
                PomodoroSession.session_type == "focus",
                PomodoroSession.is_completed.is_(True),
                func.date(PomodoroSession.started_at).between(start, end),
            )
            .group_by(focus_month)
        )
        focus_by_month = {row[0].date(): row[1] for row in self.db.execute(focus_stmt).all()}

        points: list[DailyPoint] = []
        cursor = date(start.year, start.month, 1)
        while cursor <= end:
            points.append(
                DailyPoint(
                    date=cursor,
                    tasks_completed=tasks_by_month.get(cursor, 0),
                    focus_minutes=int(focus_by_month.get(cursor, 0)),
                )
            )
            year = cursor.year + (cursor.month // 12)
            month = (cursor.month % 12) + 1
            cursor = date(year, month, 1)
        return points
