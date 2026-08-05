from dataclasses import dataclass


@dataclass(frozen=True)
class AchievementDef:
    key: str
    title: str
    description: str
    category: str  # "streak" | "tasks" | "focus" | "habit" | "goal"


ACHIEVEMENT_CATALOG: list[AchievementDef] = [
    AchievementDef("streak_3", "3-Day Streak", "Maintain a 3-day habit streak.", "streak"),
    AchievementDef("streak_7", "Week Warrior", "Maintain a 7-day habit streak.", "streak"),
    AchievementDef("streak_30", "Month Master", "Maintain a 30-day habit streak.", "streak"),
    AchievementDef("streak_100", "Centurion", "Maintain a 100-day habit streak.", "streak"),
    AchievementDef("tasks_10", "Getting Started", "Complete 10 tasks.", "tasks"),
    AchievementDef("tasks_50", "Task Slayer", "Complete 50 tasks.", "tasks"),
    AchievementDef("tasks_100", "Centurion of Tasks", "Complete 100 tasks.", "tasks"),
    AchievementDef("tasks_500", "Unstoppable", "Complete 500 tasks.", "tasks"),
    AchievementDef("focus_10h", "Focused Beginner", "Log 10 hours of focus time.", "focus"),
    AchievementDef("focus_50h", "Deep Worker", "Log 50 hours of focus time.", "focus"),
    AchievementDef("focus_100h", "Flow Master", "Log 100 hours of focus time.", "focus"),
    AchievementDef("habit_first", "Habit Former", "Create your first habit.", "habit"),
    AchievementDef("habit_five", "Habit Collector", "Maintain 5 active habits.", "habit"),
    AchievementDef("goal_first", "Goal Getter", "Complete your first goal.", "goal"),
    AchievementDef("goal_five", "Ambitious", "Complete 5 goals.", "goal"),
]

# Metric-to-threshold pairs for the achievements whose unlock rule is a
# simple "metric >= N" check. "habit_first" is handled separately since its
# rule (>= 1 habit ever created) doesn't map onto any of the shared metrics.
THRESHOLDS: dict[str, float] = {
    "streak_3": 3,
    "streak_7": 7,
    "streak_30": 30,
    "streak_100": 100,
    "tasks_10": 10,
    "tasks_50": 50,
    "tasks_100": 100,
    "tasks_500": 500,
    "focus_10h": 10,
    "focus_50h": 50,
    "focus_100h": 100,
    "habit_five": 5,
    "goal_first": 1,
    "goal_five": 5,
}
