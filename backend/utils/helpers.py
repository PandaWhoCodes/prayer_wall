import secrets
import string
import time
from typing import Optional


def generate_short_code(length: int = 8) -> str:
    """Generate a random short code for shareable URLs"""
    alphabet = string.ascii_lowercase + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def generate_id(prefix: str = "") -> str:
    """Generate a unique ID with optional prefix"""
    timestamp = int(time.time() * 1000)  # Milliseconds
    random_part = secrets.token_hex(8)
    return f"{prefix}{timestamp}_{random_part}" if prefix else f"{timestamp}_{random_part}"


def get_current_timestamp() -> int:
    """Get current Unix timestamp"""
    return int(time.time())


def get_session_id() -> str:
    """Generate anonymous session ID"""
    return f"anon_{secrets.token_urlsafe(16)}"


def is_today(timestamp: int) -> bool:
    """Check if timestamp is from today"""
    from datetime import datetime, timezone

    ts_date = datetime.fromtimestamp(timestamp, tz=timezone.utc).date()
    today = datetime.now(timezone.utc).date()
    return ts_date == today


def is_this_week(timestamp: int) -> bool:
    """Check if timestamp is from this week"""
    from datetime import datetime, timezone, timedelta

    ts_date = datetime.fromtimestamp(timestamp, tz=timezone.utc).date()
    today = datetime.now(timezone.utc).date()
    week_start = today - timedelta(days=today.weekday())
    return ts_date >= week_start
