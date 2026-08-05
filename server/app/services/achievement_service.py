import uuid
from datetime import date, datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.achievement import Achievement
from app.models.goal import Goal
from app.models.pomodoro_session import PomodoroSession
from app.models.task import Task
from app.repositories.achievement_repository import AchievementRepository
from app.schemas.achievement import AchievementRead
from app.services.habit_service import HabitService
from app.services.notification_service import NotificationService
from app.utils.achievement_catalog import ACHIEVEMENT_CATALOG, THRESHOLDS


class AchievementService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.achievements = AchievementRepository(db)
        self.notifications = NotificationService(db)

    def list_achievements(self, user_id: uuid.UUID, today: date) -> list[AchievementRead]:
        self._evaluate_and_unlock(user_id, today)
        unlocked = {a.key: a.unlocked_at for a in self.achievements.list_for_user(user_id)}
        return [
            AchievementRead(
                key=defn.key,
                title=defn.title,
                description=defn.description,
                category=defn.category,
                unlocked=defn.key in unlocked,
                unlocked_at=unlocked.get(defn.key),
            )
            for defn in ACHIEVEMENT_CATALOG
        ]

    def _evaluate_and_unlock(self, user_id: uuid.UUID, today: date) -> None:
        already_unlocked = {a.key for a in self.achievements.list_for_user(user_id)}
        remaining = [d for d in ACHIEVEMENT_CATALOG if d.key not in already_unlocked]
        if not remaining:
            return

        habit_pairs = HabitService(self.db).list_habits(user_id, today, include_archived=True)
        max_longest_streak = max((s.longest_streak for _, s in habit_pairs), default=0)
        active_habit_count = sum(1 for h, _ in habit_pairs if not h.is_archived)

        completed_tasks = (
            self.db.scalar(
                select(func.count()).select_from(Task).where(Task.user_id == user_id, Task.status == "done")
            )
            or 0
        )

        focus_minutes = (
            self.db.scalar(
                select(func.coalesce(func.sum(PomodoroSession.actual_minutes), 0)).where(
                    PomodoroSession.user_id == user_id,
                    PomodoroSession.session_type == "focus",
                    PomodoroSession.is_completed.is_(True),
                )
            )
            or 0
        )
        focus_hours = focus_minutes / 60

        completed_goals = (
            self.db.scalar(
                select(func.count()).select_from(Goal).where(Goal.user_id == user_id, Goal.status == "completed")
            )
            or 0
        )

        metrics: dict[str, float] = {
            "streak_3": max_longest_streak,
            "streak_7": max_longest_streak,
            "streak_30": max_longest_streak,
            "streak_100": max_longest_streak,
            "tasks_10": completed_tasks,
            "tasks_50": completed_tasks,
            "tasks_100": completed_tasks,
            "tasks_500": completed_tasks,
            "focus_10h": focus_hours,
            "focus_50h": focus_hours,
            "focus_100h": focus_hours,
            "habit_five": active_habit_count,
            "goal_first": completed_goals,
            "goal_five": completed_goals,
        }

        now = datetime.now(timezone.utc)
        for defn in remaining:
            if defn.key == "habit_first":
                met = len(habit_pairs) >= 1
            else:
                threshold = THRESHOLDS.get(defn.key)
                met = threshold is not None and metrics.get(defn.key, 0) >= threshold
            if met:
                self.achievements.create(Achievement(user_id=user_id, key=defn.key, unlocked_at=now))
                self.notifications.create(
                    user_id,
                    "achievement",
                    "Achievement unlocked!",
                    f'You earned "{defn.title}" — {defn.description}',
                    link="/achievements",
                )
