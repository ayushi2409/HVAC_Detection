"""Derive trained-model directory mode (cool / heat / idle) from telemetry flags."""

from __future__ import annotations

from typing import Any

from src.common_types import DeviceMode


def to_bool(value: Any) -> bool:
    if value is None:
        return False
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return value != 0
    return bool(value)


def device_mode_from_call_flags(call_for_cool: Any, call_for_heat: Any) -> DeviceMode:
    """
    Map call-for flags to filesystem / DB mode names.

    If ``call_for_cool`` is true → ``cool``. Else if ``call_for_heat`` is true → ``heat``.
    Otherwise ``idle`` (both false).
    """
    if to_bool(call_for_cool):
        return DeviceMode.COOL
    if to_bool(call_for_heat):
        return DeviceMode.HEAT
    return DeviceMode.IDLE


def device_mode_from_flat_record(record: dict) -> DeviceMode:
    """Use DB / pipeline snake_case keys ``call_for_cool`` and ``call_for_heat``."""
    return device_mode_from_call_flags(record.get("call_for_cool"), record.get("call_for_heat"))
