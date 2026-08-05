import uuid
from datetime import date, datetime, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.goal import Goal
from app.models.goal_milestone import GoalMilestone
from app.repositories.goal_milestone_repository import GoalMilestoneRepository
from app.repositories.goal_repository import GoalRepository
from app.schemas.goal import (
    GoalCreate,
    GoalMilestoneCreate,
    GoalMilestoneRead,
    GoalMilestoneUpdate,
    GoalRead,
    GoalUpdate,
)


def progress_percent(goal: Goal) -> int:
    if goal.milestones:
        completed = sum(1 for m in goal.milestones if m.is_completed)
        return round(completed / len(goal.milestones) * 100)
    return goal.manual_progress_percent


def goal_to_read(goal: Goal) -> GoalRead:
    return GoalRead(
        id=goal.id,
        title=goal.title,
        description=goal.description,
        category=goal.category,
        goal_type=goal.goal_type,
        status=goal.status,
        start_date=goal.start_date,
        target_date=goal.target_date,
        progress_percent=progress_percent(goal),
        completed_at=goal.completed_at,
        created_at=goal.created_at,
        milestones=[GoalMilestoneRead.model_validate(m) for m in goal.milestones],
    )


class GoalService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.goals = GoalRepository(db)
        self.milestones = GoalMilestoneRepository(db)

    def list_goals(self, user_id: uuid.UUID, *, status: str | None = None) -> list[Goal]:
        return self.goals.list_for_user(user_id, status=status)

    def get_goal(self, user_id: uuid.UUID, goal_id: uuid.UUID) -> Goal:
        goal = self.goals.get_for_user(goal_id, user_id)
        if goal is None:
            raise NotFoundError("Goal not found.")
        return goal

    def create_goal(self, user_id: uuid.UUID, data: GoalCreate) -> Goal:
        payload = data.model_dump()
        payload.setdefault("start_date", date.today())
        if payload["start_date"] is None:
            payload["start_date"] = date.today()
        return self.goals.create(Goal(user_id=user_id, **payload))

    def update_goal(self, user_id: uuid.UUID, goal_id: uuid.UUID, data: GoalUpdate) -> Goal:
        goal = self.get_goal(user_id, goal_id)
        updates = data.model_dump(exclude_unset=True)

        was_completed = goal.status == "completed"
        for field, value in updates.items():
            setattr(goal, field, value)

        if goal.status == "completed" and not was_completed:
            goal.completed_at = datetime.now(timezone.utc)
        elif goal.status != "completed":
            goal.completed_at = None

        return self.goals.update(goal)

    def delete_goal(self, user_id: uuid.UUID, goal_id: uuid.UUID) -> None:
        goal = self.get_goal(user_id, goal_id)
        self.goals.delete(goal)

    def add_milestone(self, user_id: uuid.UUID, goal_id: uuid.UUID, data: GoalMilestoneCreate) -> GoalMilestone:
        goal = self.get_goal(user_id, goal_id)
        position = len(goal.milestones)
        return self.milestones.create(
            GoalMilestone(goal_id=goal.id, title=data.title, target_date=data.target_date, position=position)
        )

    def update_milestone(
        self, user_id: uuid.UUID, goal_id: uuid.UUID, milestone_id: uuid.UUID, data: GoalMilestoneUpdate
    ) -> GoalMilestone:
        goal = self.get_goal(user_id, goal_id)
        milestone = self.milestones.get_for_goal(milestone_id, goal_id)
        if milestone is None:
            raise NotFoundError("Milestone not found.")

        was_completed = milestone.is_completed
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(milestone, field, value)

        if milestone.is_completed and not was_completed:
            milestone.completed_at = datetime.now(timezone.utc)
        elif not milestone.is_completed:
            milestone.completed_at = None

        milestone = self.milestones.update(milestone)
        self.db.flush()
        self.db.refresh(goal)

        # All milestones complete auto-promotes the goal, mirroring how a
        # manually-tracked goal is marked done by hand.
        if goal.milestones and all(m.is_completed for m in goal.milestones) and goal.status == "active":
            goal.status = "completed"
            goal.completed_at = datetime.now(timezone.utc)
            self.goals.update(goal)

        return milestone

    def delete_milestone(self, user_id: uuid.UUID, goal_id: uuid.UUID, milestone_id: uuid.UUID) -> None:
        self.get_goal(user_id, goal_id)
        milestone = self.milestones.get_for_goal(milestone_id, goal_id)
        if milestone is None:
            raise NotFoundError("Milestone not found.")
        self.milestones.delete(milestone)
