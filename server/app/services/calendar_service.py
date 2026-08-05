import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.goal import Goal
from app.models.goal_milestone import GoalMilestone
from app.models.habit import Habit
from app.models.habit_log import HabitLog
from app.models.task import Task
from app.schemas.calendar import CalendarEvent


class CalendarService:
    """Read-only aggregation over tasks/habits/goals — no dedicated table of its own."""

    def __init__(self, db: Session) -> None:
        self.db = db

    def list_events(self, user_id: uuid.UUID, start: date, end: date) -> list[CalendarEvent]:
        events: list[CalendarEvent] = [
            *self._task_events(user_id, start, end),
            *self._habit_events(user_id, start, end),
            *self._milestone_events(user_id, start, end),
        ]
        events.sort(key=lambda e: e.date)
        return events

    def _task_events(self, user_id: uuid.UUID, start: date, end: date) -> list[CalendarEvent]:
        stmt = select(Task).where(
            Task.user_id == user_id,
            Task.deadline.is_not(None),
            func.date(Task.deadline).between(start, end),
        )
        return [
            CalendarEvent(
                id=task.id,
                type="task",
                title=task.title,
                date=task.deadline.date(),
                status=task.status,
                priority=task.priority,
            )
            for task in self.db.scalars(stmt)
        ]

    def _habit_events(self, user_id: uuid.UUID, start: date, end: date) -> list[CalendarEvent]:
        stmt = (
            select(HabitLog, Habit.title, Habit.color)
            .join(Habit, Habit.id == HabitLog.habit_id)
            .where(HabitLog.user_id == user_id, HabitLog.log_date.between(start, end))
        )
        return [
            CalendarEvent(id=log.id, type="habit", title=title, date=log.log_date, color=color)
            for log, title, color in self.db.execute(stmt).all()
        ]

    def _milestone_events(self, user_id: uuid.UUID, start: date, end: date) -> list[CalendarEvent]:
        stmt = (
            select(GoalMilestone, Goal.title)
            .join(Goal, Goal.id == GoalMilestone.goal_id)
            .where(
                Goal.user_id == user_id,
                GoalMilestone.target_date.is_not(None),
                GoalMilestone.target_date.between(start, end),
            )
        )
        return [
            CalendarEvent(
                id=milestone.id,
                type="goal_milestone",
                title=f"{milestone.title} ({goal_title})",
                date=milestone.target_date,
                status="completed" if milestone.is_completed else "pending",
            )
            for milestone, goal_title in self.db.execute(stmt).all()
        ]
