import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.v1.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.goal import (
    GoalCreate,
    GoalMilestoneCreate,
    GoalMilestoneRead,
    GoalMilestoneUpdate,
    GoalRead,
    GoalStatus,
    GoalUpdate,
)
from app.services.goal_service import GoalService, goal_to_read

router = APIRouter(tags=["goals"])


@router.get("", response_model=list[GoalRead])
def list_goals(
    status_: GoalStatus | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[GoalRead]:
    goals = GoalService(db).list_goals(current_user.id, status=status_)
    return [goal_to_read(g) for g in goals]


@router.post("", response_model=GoalRead, status_code=status.HTTP_201_CREATED)
def create_goal(
    data: GoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> GoalRead:
    goal = GoalService(db).create_goal(current_user.id, data)
    db.flush()
    db.refresh(goal)
    return goal_to_read(goal)


@router.get("/{goal_id}", response_model=GoalRead)
def get_goal(
    goal_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> GoalRead:
    return goal_to_read(GoalService(db).get_goal(current_user.id, goal_id))


@router.patch("/{goal_id}", response_model=GoalRead)
def update_goal(
    goal_id: uuid.UUID,
    data: GoalUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GoalRead:
    goal = GoalService(db).update_goal(current_user.id, goal_id, data)
    db.flush()
    db.refresh(goal)
    return goal_to_read(goal)


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> None:
    GoalService(db).delete_goal(current_user.id, goal_id)


@router.post("/{goal_id}/milestones", response_model=GoalMilestoneRead, status_code=status.HTTP_201_CREATED)
def add_milestone(
    goal_id: uuid.UUID,
    data: GoalMilestoneCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GoalMilestoneRead:
    milestone = GoalService(db).add_milestone(current_user.id, goal_id, data)
    return GoalMilestoneRead.model_validate(milestone)


@router.patch("/{goal_id}/milestones/{milestone_id}", response_model=GoalMilestoneRead)
def update_milestone(
    goal_id: uuid.UUID,
    milestone_id: uuid.UUID,
    data: GoalMilestoneUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GoalMilestoneRead:
    milestone = GoalService(db).update_milestone(current_user.id, goal_id, milestone_id, data)
    return GoalMilestoneRead.model_validate(milestone)


@router.delete("/{goal_id}/milestones/{milestone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_milestone(
    goal_id: uuid.UUID,
    milestone_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    GoalService(db).delete_milestone(current_user.id, goal_id, milestone_id)
