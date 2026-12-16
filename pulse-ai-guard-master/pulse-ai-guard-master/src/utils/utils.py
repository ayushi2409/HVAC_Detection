from datetime import datetime
from typing import Any, cast
import pandas as pd
import pytz
from timezonefinder import TimezoneFinder
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut
from geopy.location import Location


def to_float(val: Any) -> float:
    """Coerce a single value to float; fallback to 0.0."""
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return 0.0
    if isinstance(val, bool):
        return 1.0 if val else 0.0
    try:
        return float(val)
    except (TypeError, ValueError):
        return 0.0


def to_fahrenheit(celsius: float) -> float:
    fahrenheit = (celsius * 9 / 5) + 32
    return round(fahrenheit, 2)


def delta_t_to_fahrenheit(delta_t: float) -> float:
    fahrenheit = delta_t * 9 / 5
    return round(fahrenheit, 2)


def get_timezone(latitude: float, longitude: float) -> str:
    """
    Returns the timezone string (e.g., 'America/New_York') for a given lat/lon.
    """
    time_finder = TimezoneFinder()

    tz_name = time_finder.timezone_at(lng=longitude, lat=latitude)
    if not tz_name:
        return "Unknown Timezone"
    return tz_name


def convert_utc_to_timezone(utc_dt: datetime, target_tz_name: str) -> datetime:
    """
    Converts a UTC datetime object into the specified target timezone.
    """
    try:
        # Ensure the input is treated as UTC
        if isinstance(utc_dt, str):
            # Adjust the format string if your input looks different
            utc_dt = datetime.strptime(utc_dt, "%Y-%m-%d %H:%M:%S")

        if utc_dt.tzinfo is None:
            utc_dt = pytz.utc.localize(utc_dt)

        target_tz = pytz.timezone(target_tz_name)
        return utc_dt.astimezone(target_tz)
    except Exception as e:
        print(f"Error converting timezone: {e}")
        return utc_dt


def get_location(lat: float, lon: float) -> dict[str, Any]:
    geolocator = Nominatim(user_agent="nclarity_app_v1")
    try:
        # geopy stubs type `language` as bool (default False) but accept str at runtime.
        reverse_opts: dict[str, Any] = {"language": "en"}
        location = cast(
            Location | None,
            geolocator.reverse(f"{lat}, {lon}", **reverse_opts),
        )
        if not location:
            return {"error": "No location found for these coordinates."}
        return {
            "full_address": location.address,
        }

    except GeocoderTimedOut:
        return {"error": "Service timed out. Please try again."}
    except Exception as e:
        return {"error": str(e)}
