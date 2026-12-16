"""
Service layer for Fault Accuracy Dashboard.
"""

from accuracy_dashboard.accuracy_data import (
    fetch_all_devices,
    fetch_device_summary,
    fetch_recent_feedback,
)


def get_top10_data(date_from: str = "", date_to: str = "", env: str = "staging") -> dict:
    """Data for the default landing view, optionally filtered by fault date range."""
    return {
        "view": "top10",
        "top10": fetch_all_devices(date_from=date_from, date_to=date_to, env=env),
        "date_from": date_from,
        "date_to": date_to,
        "env": env,
    }


def get_device_detail_data(device_id: str, date_from: str = "", date_to: str = "", env: str = "staging") -> dict:
    """Data for the device detail panel after a user search."""
    clean = device_id.strip()
    return {
        "view": "device",
        "device_id": clean,
        "summary":  fetch_device_summary(clean, date_from=date_from, date_to=date_to, env=env),
        "feedback": fetch_recent_feedback(clean, date_from=date_from, date_to=date_to, env=env),
        "date_from": date_from,
        "date_to": date_to,
        "env": env,
    }
