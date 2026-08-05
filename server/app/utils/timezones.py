from datetime import date, datetime, time, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


def _resolve_zone(tz_name: str) -> ZoneInfo:
    try:
        return ZoneInfo(tz_name)
    except ZoneInfoNotFoundError:
        return ZoneInfo("UTC")


def today_in_timezone(tz_name: str) -> date:
    """The user's current local calendar date — habit/streak math is date-bucketed per-user."""
    return datetime.now(_resolve_zone(tz_name)).date()


def day_bounds_in_timezone(tz_name: str, day: date) -> tuple[datetime, datetime]:
    """UTC start/end instants for a given local calendar date in the user's timezone.

    Naively combining a local-tz date with UTC tzinfo silently shifts the
    window whenever the user's local date differs from the UTC date (e.g.
    UTC+5:30 is already "tomorrow" locally) — this converts through the
    user's actual zone instead.
    """
    tz = _resolve_zone(tz_name)
    start_local = datetime.combine(day, time.min, tzinfo=tz)
    end_local = datetime.combine(day, time.max, tzinfo=tz)
    return start_local.astimezone(timezone.utc), end_local.astimezone(timezone.utc)
