import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel

from app.schemas.goal import GoalRead
from app.schemas.habit import HabitRead
from app.schemas.pomodoro import PomodoroStats
from app.schemas.task import TaskRead

AnalyticsPeriod = Literal["weekly", "monthly", "yearly"]


class UpcomingDeadline(BaseModel):
    id: uuid.UUID
    title: str
    deadline: date
    priority: str


class DashboardSummary(BaseModel):
    today_tasks: list[TaskRead]
    today_habits: list[HabitRead]
    today_goals: list[GoalRead]
    upcoming_deadlines: list[UpcomingDeadline]
    pomodoro_today: PomodoroStats
    current_streak: int
    productivity_score: float


class CategoryCount(BaseModel):
    category: str
    count: int


class DailyPoint(BaseModel):
    date: date
    tasks_completed: int
    focus_minutes: int


class AnalyticsOverview(BaseModel):
    period: AnalyticsPeriod
    task_completion_rate: float
    habit_completion_rate: float
    focus_hours: float
    goal_progress_average: float
    productivity_score: float
    category_distribution: list[CategoryCount]
    daily_series: list[DailyPoint]
