"""Types for telemetry query-filter settings read from config XML."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class QueryFilterConfig:
    """Resolved ``<QueryFilter>`` values used when fetching telemetry."""

    time_threshold: int
    number_of_records: int
    pressure_delta_psi: float
    temperature_delta_f: float
    total_amps_threshold: float
    watts_threshold: float


DEFAULT_QUERY_FILTER = QueryFilterConfig(
    time_threshold=8,
    number_of_records=500,
    pressure_delta_psi=35.0,
    temperature_delta_f=15.0,
    total_amps_threshold=10.0,
    watts_threshold=1200.0,
)
