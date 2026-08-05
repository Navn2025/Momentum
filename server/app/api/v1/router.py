from fastapi import APIRouter

from app.api.v1 import (
    achievements,
    analytics,
    auth,
    calendar,
    dashboard,
    goals,
    habits,
    health,
    journal,
    notifications,
    pomodoro,
    tasks,
    users,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router, prefix="/auth")
api_router.include_router(users.router, prefix="/users")
api_router.include_router(tasks.router, prefix="/tasks")
api_router.include_router(habits.router, prefix="/habits")
api_router.include_router(goals.router, prefix="/goals")
api_router.include_router(journal.router, prefix="/journal")
api_router.include_router(calendar.router, prefix="/calendar")
api_router.include_router(pomodoro.router, prefix="/pomodoro")
api_router.include_router(dashboard.router, prefix="/dashboard")
api_router.include_router(analytics.router, prefix="/analytics")
api_router.include_router(achievements.router, prefix="/achievements")
api_router.include_router(notifications.router, prefix="/notifications")

# Further feature routers are registered here as each module is built.
