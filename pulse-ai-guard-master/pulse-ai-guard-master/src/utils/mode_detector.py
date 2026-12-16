"""Detect device operating mode and build a clean, stabilized training dataset.

The work is organized as three layers, each handled by its own method:

- Layer 1 — ``_fetch_clean_dataset``: mode detection + NOT NULL filtering done
  inside the SQL query, plus a NULL-coverage report per telemetry column.
- Layer 2 — ``flatten_spiky_records``: remove startup/spike rows using ``ts_time``
  and the ``time_threshold`` read from config.
- Layer 3 — ``build_training_dataset``: orchestrate the layers and keep a mode
  candidate only when it has enough records.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass, field
from enum import StrEnum
from typing import Any, cast

import pandas as pd

from config.types import QueryFilterConfig
from src.common_types import DeviceMode
from src.utils.circuit_detection import (
    build_not_null_conditions,
    fetch_null_report,
    log_null_report,
)
from src.utils.utils import to_float

logger = logging.getLogger(__name__)


class ModeDetectionSource(StrEnum):
    CALL = "call"
    PHYSICS = "physics"


@dataclass(frozen=True)
class ModeCandidate:
    """One way to define the active mode (e.g. the call flag, or its physics fallback)."""

    description: str
    source: ModeDetectionSource | None
    conditions: list[str]
    params: list[Any]
    needs_stabilization: bool = False
    stabilized_time_column: str | None = None
    stamp_flag: str | None = None
    min_records: int = 1


@dataclass
class ModeFetchResult:
    """Output of :meth:`ModeDetector.build_training_dataset`."""

    data: pd.DataFrame
    source: ModeDetectionSource | None
    total_mode_matched: int = 0
    null_stats: list[tuple[str, int, float]] = field(default_factory=list)
    description: str = ""


class ModeDetector:
    """Turns a raw telemetry window into a clean, mode-matched, stabilized training set."""

    def __init__(self, query_filter: QueryFilterConfig, mode: DeviceMode):
        self.mode = mode
        self.time_threshold = query_filter.time_threshold
        self.number_of_records = query_filter.number_of_records
        self.pressure_delta_psi = query_filter.pressure_delta_psi
        self.temperature_delta_f = query_filter.temperature_delta_f
        self.total_amps_threshold = query_filter.total_amps_threshold
        self.watts_threshold = query_filter.watts_threshold

    # ------------------------------------------------------------------
    # Mode condition builders (each returns SQL predicate(s) + params)
    # ------------------------------------------------------------------
    def call_for_cool_conditions(self) -> tuple[list[str], list[Any]]:
        return (
            [
                't."call_for_cool" = %s',
                't."time_in_cooling" > %s',
            ],
            [True, self.time_threshold],
        )

    def call_for_heat_conditions(self) -> tuple[list[str], list[Any]]:
        return (
            [
                't."call_for_heat" = %s',
                't."time_in_heating" > %s',
            ],
            [True, self.time_threshold],
        )

    def idle_call_conditions(self) -> tuple[list[str], list[Any]]:
        """Rows with neither call-for-cool nor call-for-heat asserted (NULL treated as false)."""
        return (
            [
                'COALESCE(t."call_for_cool", false) = %s',
                'COALESCE(t."call_for_heat", false) = %s',
            ],
            [False, False],
        )

    def circuit_physics_cool_inner(self, circuit: int) -> tuple[str, list[Any]]:
        return (
            f"""(
        t."llpc_{circuit}" IS NOT NULL
        AND t."spc_{circuit}" IS NOT NULL
        AND t."llcsat_temp_{circuit}" IS NOT NULL
        AND t."slcsat_temp_{circuit}" IS NOT NULL
        AND (t."llpc_{circuit}" - t."spc_{circuit}") > %s
        AND (t."llcsat_temp_{circuit}" - t."slcsat_temp_{circuit}") > %s
    )""",
            [self.pressure_delta_psi, self.temperature_delta_f],
        )

    def physics_cool_condition(
        self,
        number_of_circuit: int,
        negate: bool,
        exclude_call_for_heat: bool,
    ) -> tuple[str, list[Any]]:
        """
        SQL predicate for cool-mode physics rules across inferred circuits:

        - (LLPC - SPC) > pressure_delta_psi
        - (llcsat_temp - slcsat_temp) > temperature_delta_f

        A row matches when any circuit 1..number_of_circuit satisfies both rules.
        When ``negate`` is True, returns ``NOT (...)`` for idle-mode exclusion.
        """
        circuit_conditions: list[str] = []
        params: list[Any] = []
        for circuit in range(1, number_of_circuit + 1):
            inner, circuit_params = self.circuit_physics_cool_inner(circuit)
            circuit_conditions.append(inner)
            params.extend(circuit_params)

        combined = "(" + " OR ".join(circuit_conditions) + ")"
        if exclude_call_for_heat and not negate:
            combined += ' AND COALESCE(t."call_for_heat", false) = false'
        if negate:
            return f"NOT {combined}", params
        return combined, params

    def physics_heat_condition(
        self,
        negate: bool,
        exclude_call_for_cool: bool,
    ) -> tuple[str, list[Any]]:
        """
        SQL predicate for heat-mode physics rules:

        - (sadb_1 - radb_1) > temperature_delta_f  (supply warmer than return)
        - total_amps > total_amps_threshold OR watts > watts_threshold

        When ``negate`` is True, returns ``NOT (...)`` for idle-mode exclusion.
        """
        combined = """(
        t."sadb_1" IS NOT NULL
        AND t."radb_1" IS NOT NULL
        AND (t."sadb_1" - t."radb_1") > %s
        AND (
            (t."total_amps" IS NOT NULL AND t."total_amps" > %s)
            OR (t."watts" IS NOT NULL AND t."watts" > %s)
        )
    )"""
        params: list[Any] = [
            self.temperature_delta_f,
            self.total_amps_threshold,
            self.watts_threshold,
        ]
        if exclude_call_for_cool and not negate:
            combined += ' AND COALESCE(t."call_for_cool", false) = false'
        if negate:
            return f"NOT {combined}", params
        return combined, params

    # ------------------------------------------------------------------
    # Row-level physics checks (handy for validating a single record)
    # ------------------------------------------------------------------
    @staticmethod
    def _has_reading(value: Any) -> bool:
        return value is not None and not pd.isna(value)

    def matches_physics_cool(self, row: pd.Series | dict[str, Any], number_of_circuit: int) -> bool:
        """Return True when a row satisfies cool-mode physics rules on any active circuit."""
        if isinstance(row, pd.Series):
            row = row.to_dict()

        for circuit in range(1, number_of_circuit + 1):
            raw_llpc = row.get(f"llpc_{circuit}")
            raw_spc = row.get(f"spc_{circuit}")
            raw_ll_temp = row.get(f"llcsat_temp_{circuit}")
            raw_sl_temp = row.get(f"slcsat_temp_{circuit}")

            if not all(self._has_reading(value) for value in (raw_llpc, raw_spc, raw_ll_temp, raw_sl_temp)):
                continue

            llpc = to_float(raw_llpc)
            spc = to_float(raw_spc)
            ll_temp = to_float(raw_ll_temp)
            sl_temp = to_float(raw_sl_temp)

            if (llpc - spc > self.pressure_delta_psi) and (ll_temp - sl_temp > self.temperature_delta_f):
                return True
        return False

    def matches_physics_heat(self, row: pd.Series | dict[str, Any]) -> bool:
        """Return True when a row satisfies heat-mode airside delta_t and load rules."""
        if isinstance(row, pd.Series):
            row = row.to_dict()

        raw_sadb = row.get("sadb_1")
        raw_radb = row.get("radb_1")
        if not all(self._has_reading(value) for value in (raw_sadb, raw_radb)):
            return False

        sadb = to_float(raw_sadb)
        radb = to_float(raw_radb)
        if sadb - radb <= self.temperature_delta_f:
            return False

        raw_amps = row.get("total_amps")
        raw_watts = row.get("watts")
        amps_ok = self._has_reading(raw_amps) and to_float(raw_amps) > self.total_amps_threshold
        watts_ok = self._has_reading(raw_watts) and to_float(raw_watts) > self.watts_threshold
        return amps_ok or watts_ok

    # ------------------------------------------------------------------
    # Small SQL helpers
    # ------------------------------------------------------------------
    def run_query(self, conn, selected_columns: str, conditions: list[str], params: list) -> pd.DataFrame:
        where_clause = "WHERE " + " AND ".join(conditions) if conditions else ""
        query = (f"SELECT {selected_columns} FROM ai_fdd.telemetry_data t " f'{where_clause} ORDER BY t."device_id", t."ts_time" ASC').strip()
        return pd.read_sql_query(query, conn, params=params)

    def ensure_ts_time_in_select(self, selected_columns: str) -> str:
        if "ts_time" in selected_columns:
            return selected_columns
        return f'{selected_columns}, t."ts_time"'

    @staticmethod
    def _stamp_flag(df: pd.DataFrame, flag: str) -> pd.DataFrame:
        """Mark physics-detected rows so the downstream pipeline treats them as cool/heat."""
        stamped = df.copy()
        stamped[flag] = True
        return stamped

    # ------------------------------------------------------------------
    # Layer 2 — flatten spiky records using ts_time + time_threshold
    # ------------------------------------------------------------------
    def flatten_spiky_records(self, df: pd.DataFrame, time_column: str) -> pd.DataFrame:
        """
        Remove short-lived matches by requiring each row to sit at least
        ``time_threshold`` minutes into its continuous run.

        A new run starts whenever the gap between consecutive ``ts_time`` values
        for a device exceeds ``time_threshold`` minutes. ``time_column`` records
        how long the row has been in the current run (e.g. ``time_in_cooling``).
        """
        if df.empty:
            return df

        stabilized = df.copy()
        stabilized["ts_time"] = pd.to_datetime(stabilized["ts_time"])
        stabilized = stabilized.sort_values(["device_id", "ts_time"])

        gap_limit = pd.Timedelta(minutes=self.time_threshold)
        stabilized["_run_id"] = stabilized.groupby("device_id")["ts_time"].transform(lambda timestamps: timestamps.diff().gt(gap_limit).fillna(True).cumsum())
        run_started_at = stabilized.groupby(["device_id", "_run_id"])["ts_time"].transform("min")
        stabilized[time_column] = (stabilized["ts_time"] - run_started_at).dt.total_seconds() / 60.0

        kept = stabilized.loc[stabilized[time_column] > self.time_threshold].copy()
        return cast(pd.DataFrame, kept.drop(columns=["_run_id"]))

    # ------------------------------------------------------------------
    # Mode candidates (primary call path first, then physics fallback)
    # ------------------------------------------------------------------
    def mode_candidates(self, number_of_circuit: int) -> list[ModeCandidate]:
        if self.mode == DeviceMode.COOL:
            call_conditions, call_params = self.call_for_cool_conditions()
            physics_condition, physics_params = self.physics_cool_condition(number_of_circuit, False, True)
            return [
                ModeCandidate(
                    description="call_for_cool",
                    source=ModeDetectionSource.CALL,
                    conditions=call_conditions,
                    params=call_params,
                ),
                ModeCandidate(
                    description="cool physics fallback",
                    source=ModeDetectionSource.PHYSICS,
                    conditions=[physics_condition],
                    params=physics_params,
                    needs_stabilization=True,
                    stabilized_time_column="time_in_cooling",
                    stamp_flag="call_for_cool",
                    min_records=self.number_of_records,
                ),
            ]

        if self.mode == DeviceMode.HEAT:
            call_conditions, call_params = self.call_for_heat_conditions()
            physics_condition, physics_params = self.physics_heat_condition(False, True)
            return [
                ModeCandidate(
                    description="call_for_heat",
                    source=ModeDetectionSource.CALL,
                    conditions=call_conditions,
                    params=call_params,
                ),
                ModeCandidate(
                    description="heat physics fallback",
                    source=ModeDetectionSource.PHYSICS,
                    conditions=[physics_condition],
                    params=physics_params,
                    needs_stabilization=True,
                    stabilized_time_column="time_in_heating",
                    stamp_flag="call_for_heat",
                    min_records=self.number_of_records,
                ),
            ]

        if self.mode == DeviceMode.IDLE:
            idle_conditions, idle_params = self.idle_call_conditions()
            exclude_cool_condition, exclude_cool_params = self.physics_cool_condition(number_of_circuit, True, False)
            exclude_heat_condition, exclude_heat_params = self.physics_heat_condition(True, False)
            return [
                ModeCandidate(
                    description="idle (no call flags, no cool/heat physics)",
                    source=None,
                    conditions=idle_conditions + [exclude_cool_condition, exclude_heat_condition],
                    params=idle_params + exclude_cool_params + exclude_heat_params,
                ),
            ]

        logger.warning("Unknown QueryFilter mode %r; applying no mode-specific filter", self.mode)
        return [
            ModeCandidate(
                description="no mode filter",
                source=None,
                conditions=[],
                params=[],
            ),
        ]

    # ------------------------------------------------------------------
    # Layer 1 — mode detection + NOT NULL filtering inside the SQL query
    # ------------------------------------------------------------------
    def _fetch_clean_dataset(
        self,
        conn,
        base_conditions: list[str],
        base_params: list,
        selected_columns: str,
        not_null_conditions: list[str],
        required_columns: list[str],
        candidate: ModeCandidate,
    ) -> tuple[pd.DataFrame, int, list[tuple[str, int, float]]]:
        """
        Run one mode candidate. Returns ``(clean_df, total_mode_matched, null_stats)``.

        ``clean_df`` already has both the mode predicate and the NOT NULL checks
        applied in SQL. ``null_stats`` reports how much mode-matched data each
        required column lost to NULLs.
        """
        mode_conditions = base_conditions + candidate.conditions
        mode_params = base_params + candidate.params

        total_mode_matched, null_stats = fetch_null_report(conn, mode_conditions, mode_params, required_columns)

        columns = self.ensure_ts_time_in_select(selected_columns) if candidate.needs_stabilization else selected_columns
        clean_df = self.run_query(conn, columns, mode_conditions + not_null_conditions, mode_params)
        return clean_df, total_mode_matched, null_stats

    # ------------------------------------------------------------------
    # Layer 3 — orchestrate layers and keep a candidate with enough records
    # ------------------------------------------------------------------
    def build_training_dataset(
        self,
        conn,
        base_conditions: list[str],
        base_params: list,
        selected_columns: str,
        required_columns: list[str],
        number_of_circuit: int,
    ) -> ModeFetchResult:
        """Run Layer 1 → Layer 2 → Layer 3 and return the accepted training dataset."""
        not_null_conditions = build_not_null_conditions(required_columns)
        candidates = self.mode_candidates(number_of_circuit)

        last_total = 0
        last_stats: list[tuple[str, int, float]] = []
        last_description = ""

        for candidate in candidates:
            # Layer 1: mode detection + NOT NULL in SQL, with a NULL-coverage report.
            clean_df, total_mode_matched, null_stats = self._fetch_clean_dataset(
                conn,
                base_conditions,
                base_params,
                selected_columns,
                not_null_conditions,
                required_columns,
                candidate,
            )
            last_total, last_stats, last_description = total_mode_matched, null_stats, candidate.description

            # Layer 2: flatten spiky records (only the physics fallback needs it;
            # the call path is already gated on time_in_cooling/heating in SQL).
            if candidate.needs_stabilization and candidate.stabilized_time_column:
                clean_df = self.flatten_spiky_records(clean_df, candidate.stabilized_time_column)

            # Layer 3: keep this candidate only when it has enough usable records.
            usable = len(clean_df)
            if usable >= candidate.min_records:
                if candidate.stamp_flag:
                    clean_df = self._stamp_flag(clean_df, candidate.stamp_flag)
                logger.info(
                    "Mode '%s' accepted via %s: %d usable row(s) (of %d mode-matched).",
                    self.mode,
                    candidate.description,
                    usable,
                    total_mode_matched,
                )
                log_null_report(total_mode_matched, null_stats, context=f"(mode={self.mode}, via {candidate.description})")
                return ModeFetchResult(
                    data=clean_df,
                    source=candidate.source,
                    total_mode_matched=total_mode_matched,
                    null_stats=null_stats,
                    description=candidate.description,
                )

            logger.info(
                "Mode candidate '%s' yielded %d usable row(s) (need >= %d); trying next if available.",
                candidate.description,
                usable,
                candidate.min_records,
            )

        logger.error("Mode '%s': no candidate produced enough usable rows.", self.mode)
        log_null_report(last_total, last_stats, context=f"(mode={self.mode}, via {last_description})", as_error=True)
        return ModeFetchResult(
            data=pd.DataFrame(),
            source=None,
            total_mode_matched=last_total,
            null_stats=last_stats,
            description=last_description,
        )
