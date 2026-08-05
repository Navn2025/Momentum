import logging
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.jobs.celery_app import celery_app
from app.jobs.db import job_session
from app.models.goal import Goal
from app.models.notification import Notification
from app.models.task import Task
from app.models.user import User
from app.schemas.notification import NotificationType
from app.services.analytics_service import AnalyticsService
from app.services.habit_service import HabitService
from app.services.notification_service import NotificationService
from app.utils.timezones import day_bounds_in_timezone, today_in_timezone

logger = logging.getLogger("flowtrack.jobs")


def _already_notified(
    db: Session, user_id: uuid.UUID, type_: NotificationType, related_id: uuid.UUID | None, since: datetime
) -> bool:
    stmt = select(Notification).where(
        Notification.user_id == user_id,
        Notification.type == type_,
        Notification.related_id == related_id,
        Notification.created_at >= since,
    )
    return db.scalars(stmt).first() is not None


def _active_users(db: Session) -> list[User]:
    return list(db.scalars(select(User).where(User.is_active.is_(True))))


@celery_app.task(name="app.jobs.reminder_jobs.remind_upcoming_deadlines")
def remind_upcoming_deadlines() -> None:
    """Hourly: notify about tasks due within the next 24 hours."""
    with job_session() as db:
        now = datetime.now(timezone.utc)
        horizon = now + timedelta(hours=24)
        stmt = select(Task).where(
            Task.status.not_in(("done", "archived")),
            Task.deadline.is_not(None),
            Task.deadline >= now,
            Task.deadline <= horizon,
        )
        notifications = NotificationService(db)
        count = 0
        for task in db.scalars(stmt):
            if _already_notified(db, task.user_id, "deadline_reminder", task.id, now - timedelta(hours=24)):
                continue
            notifications.create(
                task.user_id,
                "deadline_reminder",
                "Deadline coming up",
                f'"{task.title}" is due {task.deadline.strftime("%b %d, %H:%M UTC")}.',
                link="/tasks",
                related_id=task.id,
            )
            count += 1
        logger.info("remind_upcoming_deadlines: sent %d notifications", count)


@celery_app.task(name="app.jobs.reminder_jobs.remind_unlogged_habits")
def remind_unlogged_habits() -> None:
    """Daily: nudge users who still have active habits unlogged for the day."""
    with job_session() as db:
        notifications = NotificationService(db)
        count = 0
        for user in _active_users(db):
            today = today_in_timezone(user.timezone)
            habit_pairs = HabitService(db).list_habits(user.id, today)
            unlogged = [h for h, _ in habit_pairs if not any(log.log_date == today for log in h.logs)]
            if not unlogged:
                continue

            since = day_bounds_in_timezone(user.timezone, today)[0]
            if _already_notified(db, user.id, "habit_reminder", None, since):
                continue

            titles = ", ".join(h.title for h in unlogged[:3])
            more = f" and {len(unlogged) - 3} more" if len(unlogged) > 3 else ""
            notifications.create(
                user.id,
                "habit_reminder",
                "Habits waiting on you",
                f"You haven't logged {titles}{more} today.",
                link="/habits",
            )
            count += 1
        logger.info("remind_unlogged_habits: sent %d notifications", count)


@celery_app.task(name="app.jobs.reminder_jobs.remind_upcoming_goal_deadlines")
def remind_upcoming_goal_deadlines() -> None:
    """Daily: notify about active goals due within the next 3 days."""
    with job_session() as db:
        notifications = NotificationService(db)
        count = 0
        for user in _active_users(db):
            today = today_in_timezone(user.timezone)
            horizon = today + timedelta(days=3)
            stmt = select(Goal).where(
                Goal.user_id == user.id,
                Goal.status == "active",
                Goal.target_date.is_not(None),
                Goal.target_date >= today,
                Goal.target_date <= horizon,
            )
            since = day_bounds_in_timezone(user.timezone, today)[0]
            for goal in db.scalars(stmt):
                if _already_notified(db, user.id, "goal_reminder", goal.id, since):
                    continue
                notifications.create(
                    user.id,
                    "goal_reminder",
                    "Goal deadline approaching",
                    f'"{goal.title}" is due {goal.target_date.isoformat()}.',
                    link="/goals",
                    related_id=goal.id,
                )
                count += 1
        logger.info("remind_upcoming_goal_deadlines: sent %d notifications", count)


@celery_app.task(name="app.jobs.reminder_jobs.send_weekly_summaries")
def send_weekly_summaries() -> None:
    """Weekly: a productivity recap for the past 7 days."""
    with job_session() as db:
        notifications = NotificationService(db)
        count = 0
        for user in _active_users(db):
            today = today_in_timezone(user.timezone)
            since = day_bounds_in_timezone(user.timezone, today - timedelta(days=6))[0]
            if _already_notified(db, user.id, "weekly_summary", None, since):
                continue

            overview = AnalyticsService(db).overview(user.id, "weekly", today)
            notifications.create(
                user.id,
                "weekly_summary",
                "Your week in review",
                f"{overview.task_completion_rate}% task completion, {overview.focus_hours}h focused, "
                f"productivity score {overview.productivity_score}.",
                link="/analytics",
            )
            count += 1
        logger.info("send_weekly_summaries: sent %d notifications", count)
