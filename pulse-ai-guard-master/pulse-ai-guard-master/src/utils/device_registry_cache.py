"""In-process cache for slow-changing device reference data (allow-list
membership + equipment category).

Without this, every device in every telemetry batch does two point queries
against ai_fdd.allowed_devices and ai_fdd.devices - tables that only change
when a device is onboarded/offboarded or its equipment category is edited.
Both tables are cached whole (one cache key each) rather than one key per
device_id: they're small, so refreshing the whole set/map at once is cheap,
and it sidesteps SimpleCache's default 500-key eviction threshold, which
per-device_id keys would risk hitting as the fleet grows.

Backed by ``src.extensions.cache`` (Flask-Caching's SimpleCache) - the same
in-process cache already used for trained model bundles in ``model_io.py``.
Being in-process, it starts empty on every Flask server (re)start (so a
restart always picks up current DB state); short of a restart, a DB change
only shows up once DEVICE_REGISTRY_CACHE_TTL_SECONDS has elapsed since the
last refresh.
"""

import logging

from src.extensions import cache
from src.utils.db import get_all_device_ids, get_equipment_category_by_device_id

logger = logging.getLogger(__name__)

DEVICE_REGISTRY_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60  # 7 days

_ALLOWED_DEVICE_IDS_CACHE_KEY = "device_registry_cache:allowed_device_ids"
_EQUIPMENT_CATEGORY_BY_DEVICE_ID_CACHE_KEY = "device_registry_cache:equipment_category_by_device_id"


def _load_allowed_device_ids() -> set[str]:
    allowed_device_ids = cache.get(_ALLOWED_DEVICE_IDS_CACHE_KEY)
    if allowed_device_ids is None:
        allowed_device_ids = set(get_all_device_ids())
        cache.set(_ALLOWED_DEVICE_IDS_CACHE_KEY, allowed_device_ids, timeout=DEVICE_REGISTRY_CACHE_TTL_SECONDS)
        logger.info("Refreshed allowed-devices cache: %d device(s)", len(allowed_device_ids))
    return allowed_device_ids


def _load_equipment_category_by_device_id() -> dict[str, str | None]:
    equipment_category_by_device_id = cache.get(_EQUIPMENT_CATEGORY_BY_DEVICE_ID_CACHE_KEY)
    if equipment_category_by_device_id is None:
        equipment_category_by_device_id = get_equipment_category_by_device_id()
        cache.set(
            _EQUIPMENT_CATEGORY_BY_DEVICE_ID_CACHE_KEY,
            equipment_category_by_device_id,
            timeout=DEVICE_REGISTRY_CACHE_TTL_SECONDS,
        )
        logger.info("Refreshed equipment-category cache: %d device(s)", len(equipment_category_by_device_id))
    return equipment_category_by_device_id


def is_device_allowed_cached(device_id: str) -> bool:
    """True if device_id is in ai_fdd.allowed_devices.

    Served from the in-process allowed-devices cache; see module docstring
    for the refresh/staleness trade-off.
    """
    if not device_id or not str(device_id).strip():
        return False
    return device_id.strip() in _load_allowed_device_ids()


def get_equipment_category_cached(device_id: str) -> str | None:
    """Equipment category for device_id from ai_fdd.devices, or None if not found.

    Served from the in-process equipment-category cache; see module
    docstring for the refresh/staleness trade-off.
    """
    if not device_id or not str(device_id).strip():
        return None
    return _load_equipment_category_by_device_id().get(device_id.strip())
