def compute_productivity_score(
    *,
    task_completion_rate: float,
    habit_completion_rate: float,
    focus_minutes: float,
    goal_progress_average: float = 0.0,
    focus_target_minutes: float = 120.0,
) -> float:
    """A single 0-100 productivity number blending the four signals we can
    measure today. This is a starting heuristic with fixed weights, not a
    tuned model — Phase 4's AI coach is where these weights should eventually
    be learned from actual user feedback instead of guessed up front.
    """
    focus_score = min(100.0, (focus_minutes / focus_target_minutes) * 100) if focus_target_minutes > 0 else 0.0

    score = (
        task_completion_rate * 0.35
        + habit_completion_rate * 0.25
        + focus_score * 0.25
        + goal_progress_average * 0.15
    )
    return round(min(100.0, max(0.0, score)), 1)
