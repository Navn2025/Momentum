import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.goal_milestone import GoalMilestone
from app.repositories.base import BaseRepository


class GoalMilestoneRepository(BaseRepository[GoalMilestone]):
    def __init__(self, db: Session) -> None:
        super().__init__(GoalMilestone, db)

    def get_for_goal(self, milestone_id: uuid.UUID, goal_id: uuid.UUID) -> GoalMilestone | None:
        stmt = select(GoalMilestone).where(GoalMilestone.id == milestone_id, GoalMilestone.goal_id == goal_id)
        return self.db.scalars(stmt).first()
