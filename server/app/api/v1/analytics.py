from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.analytics import AnalyticsOverview, AnalyticsPeriod
from app.services.analytics_service import AnalyticsService
from app.utils.timezones import today_in_timezone

router = APIRouter(tags=["analytics"])


@router.get("/overview", response_model=AnalyticsOverview)
def get_overview(
    period: AnalyticsPeriod = "weekly",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AnalyticsOverview:
    today = today_in_timezone(current_user.timezone)
    return AnalyticsService(db).overview(current_user.id, period, today)
