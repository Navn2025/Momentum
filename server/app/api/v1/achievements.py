from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.achievement import AchievementRead
from app.services.achievement_service import AchievementService
from app.utils.timezones import today_in_timezone

router = APIRouter(tags=["achievements"])


@router.get("", response_model=list[AchievementRead])
def list_achievements(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[AchievementRead]:
    today = today_in_timezone(current_user.timezone)
    return AchievementService(db).list_achievements(current_user.id, today)
