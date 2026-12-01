"""Signed time stamps that show how long the request form was open."""

import time

from django.core import signing

SALT = 'app_feedback.form_token'
MIN_SECONDS = 3


def now() -> float:
    """Return the current time in seconds."""
    return time.time()


def issue_form_token() -> str:
    """Return a signed token with the time the form was opened."""
    return signing.dumps(now(), salt=SALT)


def opened_at(token: object) -> float | None:
    """Return the signed opening time of the token, or None if it is not valid."""
    if not isinstance(token, str):
        return None
    try:
        value = signing.loads(token, salt=SALT)
    except signing.BadSignature:
        return None
    return value if isinstance(value, int | float) else None


def is_filled_in_human_time(token: object) -> bool:
    """Return whether the form was open long enough for a person to fill it in."""
    opened = opened_at(token)
    return opened is not None and now() - opened >= MIN_SECONDS
