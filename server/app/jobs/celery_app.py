from celery import Celery
from celery.schedules import crontab

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery("flowtrack", broker=settings.REDIS_URL, backend=settings.REDIS_URL)
celery_app.conf.timezone = "UTC"
celery_app.conf.task_default_queue = "flowtrack"

celery_app.conf.beat_schedule = {
    "remind-upcoming-deadlines": {
        "task": "app.jobs.reminder_jobs.remind_upcoming_deadlines",
        "schedule": crontab(minute=0),  # hourly
    },
    "remind-unlogged-habits": {
        "task": "app.jobs.reminder_jobs.remind_unlogged_habits",
        "schedule": crontab(hour=18, minute=0),  # 18:00 UTC daily
    },
    "remind-upcoming-goal-deadlines": {
        "task": "app.jobs.reminder_jobs.remind_upcoming_goal_deadlines",
        "schedule": crontab(hour=9, minute=0),  # 09:00 UTC daily
    },
    "send-weekly-summaries": {
        "task": "app.jobs.reminder_jobs.send_weekly_summaries",
        "schedule": crontab(day_of_week=0, hour=18, minute=0),  # Sunday 18:00 UTC
    },
}

# autodiscover_tasks() alone only registers lazily inside a real worker/beat
# bootstrap — an explicit import guarantees the tasks are registered any time
# this module is imported (worker, beat, tests, or a plain script).
import app.jobs.reminder_jobs  # noqa: E402,F401
