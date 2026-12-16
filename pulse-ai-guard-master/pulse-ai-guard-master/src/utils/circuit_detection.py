import logging

import pandas as pd

logger = logging.getLogger(__name__)

CIRCUIT_2_PRESSURE_COLS = ("llpc_2", "spc_2")
CIRCUIT_3_PRESSURE_COLS = ("llpc_3", "spc_3")
CIRCUIT_4_PRESSURE_COLS = ("llpc_4", "spc_4")

COMMON_REQUIRED_COLUMNS = [
    "oadb_1",
    "oarh_1",
    "sadb_1",
    "sarh_1",
    "radb_1",
    "rarh_1",
    "llpc_1",
    "spc_1",
]

CHILLER_REQUIRED_COLUMNS = [
    "wst",
    "wrt",
    "wsp",
    "wrp",
    "oadb_1",
    "oarh_1",
    "llpc_1",
    "spc_1",
]


def infer_number_of_circuits_from_dataframe(df: pd.DataFrame) -> int:
    for cols, count in [
        (CIRCUIT_4_PRESSURE_COLS, 4),
        (CIRCUIT_3_PRESSURE_COLS, 3),
        (CIRCUIT_2_PRESSURE_COLS, 2),
    ]:
        for col in cols:
            if col not in df.columns:
                continue
            active = df[col].dropna()
            if not active.empty and (active != 0).any():
                return count
    return 1


def infer_number_of_circuits(
    conn,
    base_conditions: list[str],
    params: list,
) -> int:
    logger.info("[circuit-detection] Probing telemetry for circuit pressure activity (checking 4 → 3 → 2)")
    for cols, count in [
        (CIRCUIT_4_PRESSURE_COLS, 4),
        (CIRCUIT_3_PRESSURE_COLS, 3),
        (CIRCUIT_2_PRESSURE_COLS, 2),
    ]:
        pressure_predicates = " OR ".join(f'(t."{col}" IS NOT NULL AND t."{col}" != 0)' for col in cols)
        conditions = [*base_conditions, f"({pressure_predicates})"]
        where_clause = "WHERE " + " AND ".join(conditions)
        query = f"SELECT 1 FROM ai_fdd.telemetry_data t {where_clause} LIMIT 1"
        with conn.cursor() as cur:
            cur.execute(query, params)
            if cur.fetchone() is not None:
                logger.info("[circuit-detection] Result: %d circuit(s) detected", count)
                return count
    logger.info("[circuit-detection] Result: 1 circuit(s) detected")
    return 1


def get_required_not_null_columns(number_of_circuit: int, device_type: str | None = None) -> list[str]:
    circuit_cols = [col for i in range(1, number_of_circuit + 1) for col in (f"slcsat_temp_{i}", f"llcsat_temp_{i}")]
    if device_type and device_type.lower() == "chiller":
        return CHILLER_REQUIRED_COLUMNS
    return list(COMMON_REQUIRED_COLUMNS)


def build_not_null_conditions(columns: list[str]) -> list[str]:
    return [f't."{col}" IS NOT NULL' for col in columns]


def classify_empty_result(total_rows: int, null_stats: list[tuple[str, int, float]]) -> str:
    columns_with_nulls = [item for item in null_stats if item[1] > 0]
    if total_rows > 0 and columns_with_nulls:
        null_detail = ", ".join(
            f"{col} {null_pct:.1f}% null"
            for col, _null_count, null_pct in sorted(columns_with_nulls, key=lambda item: -item[1])
        )
        return f"Null values for required column(s): fetched {total_rows} row(s); {null_detail}"
    return f"Insufficient training data: fetched {total_rows} row(s)"


def fetch_null_report(
    conn,
    conditions: list[str],
    params: list,
    required_columns: list[str],
) -> tuple[int, list[tuple[str, int, float]]]:
    where_clause = "WHERE " + " AND ".join(conditions) if conditions else ""
    select_parts = ["COUNT(*) AS total_rows"]
    for col in required_columns:
        select_parts.append(f'COUNT(*) FILTER (WHERE t."{col}" IS NULL) AS "{col}__nulls"')
    query = f"SELECT {', '.join(select_parts)} FROM ai_fdd.telemetry_data t {where_clause}".strip()

    report = pd.read_sql_query(query, conn, params=params)
    row = report.iloc[0]
    total_rows = int(row["total_rows"] or 0)

    stats: list[tuple[str, int, float]] = []
    for col in required_columns:
        null_count = int(row[f"{col}__nulls"] or 0)
        null_pct = (100.0 * null_count / total_rows) if total_rows else 0.0
        stats.append((col, null_count, null_pct))
    return total_rows, stats


def log_null_report(
    total_rows: int,
    stats: list[tuple[str, int, float]],
    *,
    context: str = "",
    as_error: bool = False,
) -> None:
    log = logger.error if as_error else logger.info
    suffix = f" {context}" if context else ""

    if total_rows == 0:
        log("Null report%s: no rows matched the mode conditions; nothing to inspect.", suffix)
        return

    log("Null report%s: %d mode-matched row(s); required-column NULL coverage:", suffix, total_rows)
    columns_with_nulls = [item for item in stats if item[1] > 0]
    if not columns_with_nulls:
        log("  - all required columns fully populated (0%% NULL)")
        return
    for col, null_count, null_pct in sorted(columns_with_nulls, key=lambda item: -item[1]):
        log("  - %s: %d/%d row(s) (%.1f%%) NULL", col, null_count, total_rows, null_pct)
