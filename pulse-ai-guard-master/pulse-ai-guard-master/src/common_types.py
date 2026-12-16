from enum import StrEnum

"""Common types for the application."""


class DeviceMode(StrEnum):
    IDLE = "idle"
    COOL = "cool"
    HEAT = "heat"


class SensorFault(StrEnum):
    FAULT_CATEGORY = "Sensor"
    FAULT_TYPE = "Sensor Fault"