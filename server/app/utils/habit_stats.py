from collections import Counter
from datetime import date, timedelta
from typing import TypedDict


class HabitStatsDict(TypedDict):
    current_streak: int
    longest_streak: int
    completion_rate: float
    total_completions: int


def _period_key(d: date, frequency: str) -> tuple[int, ...]:
    if frequency == "weekly":
        iso = d.isocalendar()
        return (iso[0], iso[1])
    if frequency == "monthly":
        return (d.year, d.month)
    return (d.year, d.month, d.day)  # daily


def _period_sequence(start: date, end: date, frequency: str) -> list[tuple[int, ...]]:
    """Every distinct period key from start to end inclusive, oldest first."""
    periods: list[tuple[int, ...]] = []
    seen: set[tuple[int, ...]] = set()
    cursor = start
    while cursor <= end:
        key = _period_key(cursor, frequency)
        if key not in seen:
            seen.add(key)
            periods.append(key)
        cursor += timedelta(days=1)
    return periods


def compute_habit_stats(
    log_dates: list[date], frequency: str, target_per_period: int, since: date, today: date
) -> HabitStatsDict:
    """Streaks and completion rate, bucketed by the habit's frequency.

    A period (day/week/month) counts as complete once it has at least
    target_per_period logged entries. The still-in-progress current period
    is excluded from streak-breaking — an undone habit "today" doesn't zero
    out yesterday's streak until the day actually ends.
    """
    if since > today:
        since = today

    counts = Counter(_period_key(d, frequency) for d in log_dates)
    periods = _period_sequence(since, today, frequency)
    completed = {p for p in periods if counts.get(p, 0) >= target_per_period}

    total_periods = len(periods)
    completion_rate = round(len(completed) / total_periods * 100, 1) if total_periods else 0.0

    reversed_periods = list(reversed(periods))
    current_period = _period_key(today, frequency)
    if reversed_periods and reversed_periods[0] == current_period and reversed_periods[0] not in completed:
        reversed_periods = reversed_periods[1:]

    current_streak = 0
    for period in reversed_periods:
        if period in completed:
            current_streak += 1
        else:
            break

    longest_streak = 0
    running = 0
    for period in periods:
        if period in completed:
            running += 1
            longest_streak = max(longest_streak, running)
        else:
            running = 0

    return {
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "completion_rate": completion_rate,
        "total_completions": len(log_dates),
    }
