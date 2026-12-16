from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class DeviceProfile:
    location: dict
    building_name: str
    unit_tag: str
    equip_category: str
    system_type: str
    manufacturer: str
    model_no: str
    tonnage: float
    btu_h: float
    blower_type: str
    blower_voltage: str
    condenser_voltage: str
    heating_type: str
    amp_range: str
    alert_thresholds: dict[str, float]
    refrigerant_name: str
    refrigerant_pressure_coefficients: dict[str, float]
    capacity_control: str
    dehumidification_present: bool
    metering_device_type: str
    target_subcooling: int
    number_of_circuits: int
    instructions: str


@dataclass(frozen=True)
class RecentFault:
    llm_response: str
    created_at: datetime
    feedback: str
