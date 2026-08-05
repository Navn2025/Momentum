from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.analytics import DashboardSummary
from app.services.analytics_service import AnalyticsService
from app.utils.timezones import today_in_timezone

router = APIRouter(tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> DashboardSummary:
    today = today_in_timezone(current_user.timezone)
    return AnalyticsService(db).dashboard_summary(current_user.id, today, current_user.timezone)
