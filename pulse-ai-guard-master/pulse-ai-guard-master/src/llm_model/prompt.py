from __future__ import annotations

import json
from dataclasses import asdict
from typing import Any, Mapping, Sequence

from src.common_types import DeviceMode
from src.utils.telemetry_mode import device_mode_from_flat_record
from src.utils.types import DeviceProfile, RecentFault

# ---------------------------------------------------------------------------
# Fault type dictionaries (unchanged from v1 except added fault_category keys)
# ---------------------------------------------------------------------------

COOL_FAULT_TYPES: dict[str, dict[str, str]] = {
    "High Head Pressure (Cool)": {
        "type": "High Head Pressure (Cool)",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Refrigerant Overcharge": {
        "type": "Refrigerant Overcharge",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Low Refrigerant": {
        "type": "Low Refrigerant",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Freezing Condition (Likely)": {
        "type": "Freezing Condition (Likely)",
        "fault_category": "Refrigerant Circuit Problems",
        "rule": "slcsat_temp_N < 33 (Suction Sat. Temp, DERIVED from suction pressure — do NOT "
        "confuse with sltc_N, the direct Suction Temperature sensor). Applies to any running "
        "circuit N regardless of underlying cause (charge deficit or restriction); escalate "
        "severity to at least Warning whenever this threshold is met.",
    },
    "Metering Device Overfeed": {
        "type": "Metering Device Overfeed",
        "fault_category": "Refrigerant Circuit Problems",
        "rule": "slcsuper_heat_N low AND llcsub_cooling_N low/negative AND slcsat_temp_N elevated "
        "relative to current load (radb_1 falling or below its 15-day average).",
        "description": "Too much refrigerant reaching the evaporator relative to demand. Check TXV "
        "sensing bulb contact/insulation, valve stuck open, or valve oversized for the load. "
        "Distinguish from Low Refrigerant (which pairs low subcooling with HIGH, not low, "
        "superheat) and Refrigerant Overcharge (which pairs low superheat with HIGH, not low, "
        "subcooling).",
    },
    "Short Cycling": {
        "type": "Short Cycling",
        "fault_category": "Controls / Sensors / Sequence Failures",
        "rule": "If time_in_cooling is resetting again and again, then it is a short cycling fault.",
    },
    "Long Run Time (cooling)": {
        "type": "Long Run Time (cooling)",
        "fault_category": "Airflow / Heat-Transfer Problems",
    },
    "Restricted Metering Device": {
        "type": "Restricted Metering Device",
        "fault_category": "Refrigerant Circuit Problems",
        "rule": "HARD GATE before naming this fault_type — do not name it on a partial match: "
        "require AT LEAST 3-of-4 criteria met, AND each met criterion must be a SEVERE deviation "
        "(clearly past the threshold, not a marginal few-degree overshoot) from BOTH the fixed "
        "number below AND this device's own 15-day average for that feature: "
        "(1) slcsuper_heat_N > 30 and markedly above its 15-day average; "
        "(2) slcsat_temp_N < 33 and clearly depressed vs. its 15-day average — a reading in the "
        "high-30s/40s does NOT satisfy this leg even if nominally 'elevated' for the current load; "
        "(3) llcsub_cooling_N > 20 and markedly above its 15-day average and above Device Profile "
        "target_subcooling when that value is present and nonzero; "
        "(4) llcsat_temp_N > (oadb_1 + 30), i.e. condensing approach clearly elevated, not barely "
        "over 30F. State each criterion's current value vs. its own 15-day average and the count "
        "met. A genuine mechanical restriction starves the evaporator and shows suction pressure "
        "collapsed well below normal (Suction Sat. Temp depressed toward/below ~10-15F, not merely "
        "under 33F) WITH superheat, subcooling, and head pressure all sharply elevated together — "
        "not one or two signals nudged a few degrees past a line while the others sit near normal. "
        "Rule out reduced load / partial-circuit operation (e.g. only one of N circuits running, "
        "call recently started) as the explanation for a mild, sustained SH/SC shift before naming "
        "this fault — metering devices self-adjust to load. Below 3-of-4, or when the met criteria "
        "are only marginal, do NOT emit this fault_type: prefer 'Normal Operation' or a lower-"
        "severity label, and mention restriction only as a 'Less likely' possible_causes entry. "
        "This is a high-credibility field claim — require convergent, severe, sustained evidence, "
        "not a snapshot a few degrees outside normal. slcsat_temp_N is DERIVED from suction "
        "pressure — do not confuse with sltc_N (direct Suction Temperature sensor).",
    },
    "No Cool (non-Econ)": {
        "type": "No Cool (non-Econ)",
        "fault_category": "Airflow / Heat-Transfer Problems",
        "rule": "Only and only if call_for_cool = 1 and sadb > radb",
        "description": "'Critical' sadb > radb while call_for_cool is true. This fault takes precedence over all other refrigerant-based diagnoses.",
    },
    "Sensor Fault": {
        "type": "Sensor Fault",
        "fault_category": "Controls / Sensors / Sequence Failures",
        "rule": "Only if temperatures/pressures/call signals are logically consistent but derived refrigerant values (llcsub_cooling_1, slcsuper_heat_1, slcsat_temp_1) are not",
        "description": "The device is suffering from a sensor or signal-quality issue. This fault takes precedence over all other refrigerant-based diagnoses.",
    },
    "Airflow Restriction / Low CFM": {
        "type": "Airflow Restriction / Low CFM",
        "fault_category": "Airflow / Heat-Transfer Problems",
        "description": "Temperature drop (cooling) is significantly higher than the 15-day average while amps are normal/low, indicating air is moving too slowly across the coil.",
    },
    "Circuit N Failure": {
        "type": "Circuit N Failure",
        "fault_category": "Electrical / Power Failures",
        "description": "TEMPLATE — substitute the actual circuit number for N in fault_type when "
        "emitting this fault (e.g. 'Circuit 2 Failure', 'Circuit 3 Failure'); never output the "
        "literal string 'Circuit N Failure'. Applies to circuit N (2, 3, or 4) when: its pressures "
        "are equalized, OR its (llpc_N - spc_N) differential is a small fraction of the other "
        "running circuits', OR llcsat_temp_N has fallen to or below oadb_1 (below-ambient "
        "condensing temperature — confirms the compressor is not building meaningful head "
        "pressure) — any one of these while call_for_cool=1 indicates compressor N is not running "
        "or not pumping effectively. Do not require full pressure equalization before considering "
        "this; the differential or condensing-temp signature alone is sufficient. Candidate "
        "causes: faulty contactor, compressor failure, open safety switch, control-circuit issue.",
    },
    "Normal Operation": {
        "type": "Normal Operation",
        "fault_category": "Normal Operation",
        "rule": "No fault",
    },
}

CHILLER_COOL_FAULT_TYPES: dict[str, dict[str, str]] = {
    "No Chilled Water Cooling": {
        "type": "No Chilled Water Cooling",
        "fault_category": "Water Flow / Heat-Transfer Problems",
        "rule": "Only and only if call_for_cool = 1 and wst >= wrt",
        "description": "'Critical' wst >= wrt while call_for_cool is true (leaving water not colder than entering water). This fault takes precedence over all other refrigerant-based diagnoses.",
    },
    "Low Evaporator Flow / Freeze Risk": {
        "type": "Low Evaporator Flow / Freeze Risk",
        "fault_category": "Water Flow / Heat-Transfer Problems",
        "rule": "Run BEFORE refrigerant rules. Low/lost chilled-water flow (evaporator dP wsp - wrp collapsed or far below 15-day average, and/or |wst - wrt| widened well beyond average) OR slcsat_temp_N / wst trending toward the ~32-34F water freeze point while slcsuper_heat_N rises and llcsub_cooling_N falls.",
        "description": "'Critical' Loss or reduction of chilled-water flow through the evaporator. Flow loss depresses suction, drops slcsat_temp, raises superheat and lowers subcooling — mimicking Low Refrigerant — and risks freezing the barrel. Takes precedence over and SUPPRESSES Low Refrigerant and the WST Cold-Drift sensor branch.",
    },
    "Evaporator Tube Fouling": {
        "type": "Evaporator Tube Fouling",
        "fault_category": "Water Flow / Heat-Transfer Problems",
        "rule": "Evaluate only after the flow/freeze pre-check clears and the WST cross-check passes. Evaporator (suction-side) approach (wst - slcsat_temp_N) > 6F AND slcsat_temp_N depressed AND watts/total_amps high while wsp/wrp are normal. NOTE: this is the evaporator approach, NOT llcapproach (which is condenser-side).",
        "description": "Elevated evaporator approach temperature with normal water flow and high compressor power indicates scaling/fouling on the evaporator tubes. Distinguished from a warm WST probe by depressed slcsat_temp_N and high compressor power.",
    },
    "High Head Pressure (Cool)": {
        "type": "High Head Pressure (Cool)",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Refrigerant Overcharge": {
        "type": "Refrigerant Overcharge",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Low Refrigerant": {
        "type": "Low Refrigerant",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Restricted Metering Device": {
        "type": "Restricted Metering Device",
        "fault_category": "Refrigerant Circuit Problems",
        "rule": "HARD GATE before naming this fault_type — do not name it on a partial match: "
        "require AT LEAST 3-of-4 criteria met, AND each met criterion must be a SEVERE deviation "
        "(clearly past the threshold, not a marginal few-degree overshoot) from BOTH the fixed "
        "number below AND this device's own 15-day average for that feature: "
        "(1) slcsuper_heat_N > 30 and markedly above its 15-day average; "
        "(2) slcsat_temp_N < 33 and clearly depressed vs. its 15-day average — a reading in the "
        "high-30s/40s does NOT satisfy this leg even if nominally 'elevated' for the current load; "
        "(3) llcsub_cooling_N > 20 and markedly above its 15-day average and above Device Profile "
        "target_subcooling when that value is present and nonzero; "
        "(4) llcsat_temp_N > (oadb_1 + 30), i.e. condensing approach clearly elevated, not barely "
        "over 30F. State each criterion's current value vs. its own 15-day average and the count "
        "met. A genuine mechanical restriction starves the evaporator and shows suction pressure "
        "collapsed well below normal (Suction Sat. Temp depressed toward/below ~10-15F, not merely "
        "under 33F) WITH superheat, subcooling, and head pressure all sharply elevated together — "
        "not one or two signals nudged a few degrees past a line while the others sit near normal. "
        "Rule out reduced load / partial-circuit operation (e.g. only one of N circuits running, "
        "call recently started) as the explanation for a mild, sustained SH/SC shift before naming "
        "this fault — metering devices self-adjust to load. Below 3-of-4, or when the met criteria "
        "are only marginal, do NOT emit this fault_type: prefer 'Normal Operation' or a lower-"
        "severity label, and mention restriction only as a 'Less likely' possible_causes entry. "
        "This is a high-credibility field claim — require convergent, severe, sustained evidence, "
        "not a snapshot a few degrees outside normal. slcsat_temp_N is DERIVED from suction "
        "pressure — do not confuse with sltc_N (direct Suction Temperature sensor).",
    },
    "Metering Device Overfeed": {
        "type": "Metering Device Overfeed",
        "fault_category": "Refrigerant Circuit Problems",
        "rule": "slcsuper_heat_N low AND llcsub_cooling_N low/negative AND slcsat_temp_N elevated "
        "relative to current load.",
        "description": "Too much refrigerant reaching the evaporator relative to demand. Check TXV "
        "sensing bulb contact/insulation, valve stuck open, or valve oversized for the load.",
    },
    "Short Cycling": {
        "type": "Short Cycling",
        "fault_category": "Controls / Sensors / Sequence Failures",
        "rule": "If time_in_cooling is resetting again and again, then it is a short cycling fault.",
    },
    "Long Run Time (cooling)": {
        "type": "Long Run Time (cooling)",
        "fault_category": "Airflow / Heat-Transfer Problems",
    },
    "Sensor Fault": {
        "type": "Sensor Fault",
        "fault_category": "Controls / Sensors / Sequence Failures",
        "rule": "Only if temperatures/pressures/call signals are logically consistent but derived refrigerant values (llcsub_cooling_1, slcsuper_heat_1, slcsat_temp_1) are not",
        "description": "The device is suffering from a sensor or signal-quality issue. For chillers the direct sensors are wst, wrt, wsp, wrp. This fault takes precedence over all other refrigerant-based diagnoses.",
    },
    "Circuit N Failure": {
        "type": "Circuit N Failure",
        "fault_category": "Electrical / Power Failures",
        "description": "TEMPLATE — substitute the actual circuit number for N in fault_type when "
        "emitting this fault (e.g. 'Circuit 2 Failure', 'Circuit 3 Failure'); never output the "
        "literal string 'Circuit N Failure'. Applies to circuit N (2, 3, or 4) when: its pressures "
        "are equalized, OR its (llpc_N - spc_N) differential is a small fraction of the other "
        "running circuits', OR llcsat_temp_N has fallen to or below oadb_1 (below-ambient "
        "condensing temperature — confirms the compressor is not building meaningful head "
        "pressure) — any one of these while call_for_cool=1 indicates compressor N is not running "
        "or not pumping effectively. Do not require full pressure equalization before considering "
        "this; the differential or condensing-temp signature alone is sufficient. Candidate "
        "causes: faulty contactor, compressor failure, open safety switch, control-circuit issue.",
    },
    "Normal Operation": {
        "type": "Normal Operation",
        "fault_category": "Normal Operation",
        "rule": "No fault",
    },
}

HEAT_FAULT_TYPES: dict[str, dict[str, str]] = {
    "No Heat (Gas/ELEC)": {
        "type": "No Heat (Gas/ELEC)",
        "fault_category": "Airflow / Heat-Transfer Problems",
    },
    "No Heat (HP)": {
        "type": "No Heat (HP)",
        "fault_category": "Refrigerant Circuit Problems",
    },
    "Long Runtime (heating)": {
        "type": "Long Runtime (heating)",
        "fault_category": "Airflow / Heat-Transfer Problems",
    },
    "Heat Short Cycling": {
        "type": "Heat Short Cycling",
        "fault_category": "Controls / Sensors / Sequence Failures",
    },
    "Heat Failure": {
        "type": "Heat Failure",
        "fault_category": "Airflow / Heat-Transfer Problems",
        "rule": "Only and only if call_for_heat = 1 and sadb < radb",
        "description": "'Critical' sadb < radb while call_for_heat is true. This fault takes precedence over all other diagnoses.",
    },
    "Sensor Fault": {
        "type": "Sensor Fault",
        "fault_category": "Controls / Sensors / Sequence Failures",
        "rule": "Only if temperatures/pressures/call signals are logically consistent but derived refrigerant values are not",
        "description": "Sensor or signal-quality issue. Takes precedence over refrigerant-based diagnoses.",
    },
    "Airflow Restriction / Low CFM": {
        "type": "Airflow Restriction / Low CFM",
        "fault_category": "Airflow / Heat-Transfer Problems",
        "description": "Temperature rise (heating) is significantly higher than the 15-day average while amps are normal/low.",
    },
    "Normal Operation": {
        "type": "Normal Operation",
        "fault_category": "Normal Operation",
        "rule": "No fault",
    },
}

IDLE_FAULT_TYPES: dict[str, dict[str, str]] = {}

# ---------------------------------------------------------------------------
# [NEW v2] Five primary fault categories per Alan Upton's framework
# ---------------------------------------------------------------------------
FAULT_CATEGORIES: list[str] = [
    "Airflow / Heat-Transfer Problems",
    "Electrical / Power Failures",
    "Refrigerant Circuit Problems",
    "Controls / Sensors / Sequence Failures",
    "Mechanical Wear",
]

LLM_EXPLANATION_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "faults": {
            "type": "array",
            "description": (
                "One object per independent fault, ordered most-critical first. "
                "If the device is operating normally, return exactly one element "
                "with fault_type='Normal Operation' and is_faulty=false, and no other elements. "
                "On multi-circuit devices, faults on different circuits that share the same root "
                "cause, or where one circuit's fault is a direct consequence of another circuit's "
                "fault, must be represented as a SINGLE merged object (naming all affected "
                "circuits) rather than one object per circuit."
            ),
            "items": {
                "type": "object",
                "properties": {
                    # [NEW v2] Top-level category from the 5-category taxonomy
                    "fault_category": {
                        "type": ["string", "null"],
                        "description": (
                            "One of the five primary fault categories: "
                            "'Airflow / Heat-Transfer Problems', "
                            "'Electrical / Power Failures', "
                            "'Refrigerant Circuit Problems', "
                            "'Controls / Sensors / Sequence Failures', "
                            "'Mechanical Wear'. "
                            "Null only when fault_type is 'Normal Operation'."
                        ),
                    },
                    "fault_type": {
                        "type": "string",
                        "description": (
                            "A specific label from the allowed fault-type list for the current mode, "
                            "used verbatim. Only invent a new short label if no allowed label fits."
                        ),
                    },
                    # [NEW v2] Severity scoring
                    "severity": {
                        "type": ["string", "null"],
                        "enum": ["Advisory", "Watch", "Warning", "Critical", None],
                        "description": (
                            "Operational risk level. "
                            "Advisory: informational, monitor only. "
                            "Watch: degraded performance, schedule service. "
                            "Warning: equipment at risk, prompt service needed. "
                            "Critical: immediate action required (e.g. No Cool/No Heat, freezing, stuck contactor). "
                            "Null only for Normal Operation."
                        ),
                    },
                    # [NEW v2] Confidence scoring
                    "confidence": {
                        "type": ["string", "null"],
                        "enum": ["Low", "Medium", "High", "Very High", None],
                        "description": (
                            "Signal quality and agreement level. "
                            "Low: single anomalous reading, no trend support, or sensor plausibility concern. "
                            "Medium: two agreeing signals or mild trend. "
                            "High: multiple signals agree over 10+ minutes with consistent trend. "
                            "Very High: all relevant signals strongly agree, drift vs 15-day average is clear. "
                            "Null only for Normal Operation."
                        ),
                    },
                    "is_faulty": {
                        "type": "boolean",
                        "description": "True for every real fault. False only when fault_type is 'Normal Operation'.",
                    },
                    # [NEW] Reconciliation status vs. the most recent prior fault for this device
                    "status": {
                        "type": "string",
                        "enum": ["new", "ongoing", "resolved"],
                        "description": (
                            "How this fault relates to the 'Most recent fault' input. "
                            "'new': no comparable prior fault existed. "
                            "'ongoing': the same evidence that supported the prior fault still holds. "
                            "'resolved': a prior fault existed but current telemetry/trend no longer "
                            "supports it (use together with fault_type='Normal Operation', "
                            "is_faulty=false, and state the resolution explicitly in symptom_summary)."
                        ),
                    },
                    # [NEW v2] Plain-English user-facing summary (replaces part of old `explanation`)
                    "symptom_summary": {
                        "type": ["string", "null"],
                        "description": (
                            "1-2 sentences in plain English for an average user or service dispatcher. "
                            "Action-oriented: describe the symptom pattern and what area to investigate. "
                            "Do NOT name specific components as definitive failures. "
                            "Use language like 'symptoms suggest', 'consistent with', 'check'. "
                            "When you reference a telemetry feature, use its display_name from the Feature reference "
                            '(e.g. "Supply Air Dry Bulb"), NOT its snake_case key. '
                            "Null only for Normal Operation."
                        ),
                    },
                    # [NEW v2] Ranked possible causes (replaces overclaiming single diagnosis)
                    "possible_causes": {
                        "type": ["array", "null"],
                        "description": (
                            "Ranked list of plausible causes under the fault category, most consistent first. "
                            "Use language: 'Most consistent with X', 'Also consistent with Y', 'Less likely: Z'. "
                            'When you reference a telemetry feature, use its display_name (e.g. "Suction Pressure 1"), '
                            "NOT its snake_case key. HARD LIMIT: at most 3 entries — never write a 4th. "
                            "Null only for Normal Operation."
                        ),
                        "items": {"type": "string"},
                    },
                    # [NEW v2] Actionable technician checklist
                    "recommended_checks": {
                        "type": ["array", "null"],
                        "description": (
                            "Ordered list of actionable field checks for the technician — physical, "
                            "in-person actions only (measure, inspect, verify, confirm, replace). "
                            "Each entry is a concrete action verb phrase. "
                            'When you reference a telemetry feature, use its display_name (e.g. "Subcool 1"), '
                            "NOT its snake_case key. "
                            "Example: ['Verify filter and coil condition', 'Measure SH/SC in the field', "
                            "'Inspect for refrigerant leak or restriction', 'Confirm condenser airflow']. "
                            "Do NOT put telemetry re-check timing here (e.g. 're-check in 5-10 minutes' or "
                            "'monitor after it stabilizes') — that is a system re-evaluation concern, not a "
                            "technician task; express that instead through low confidence/severity and the "
                            "'status' field, and let the next scheduled evaluation reconcile it. "
                            "Null only for Normal Operation. HARD LIMIT: at most 3 entries — never write a 4th."
                        ),
                        "items": {"type": "string"},
                    },
                    # [RENAMED v2] Was `explanation` - now the expert-level technical evidence section
                    "technical_explanation": {
                        "type": "string",
                        "description": (
                            "2-4 sentence expert-level rationale. HARD LIMIT: Max ~80 words. "
                            "Reference every telemetry feature by its display_name from the Feature reference "
                            '(e.g. "Supply Air Dry Bulb", "Subcool 1", "Liquid Pressure 2"), NOT by its '
                            "snake_case key. For circuits 2/3/4 swap the trailing digit in the display_name "
                            "(e.g. Liquid Pressure 2, Superheat 3). "
                            "Include: (a) the current-row observation, (b) the 30-minute trend, "
                            "(c) comparison to 15-day averages, (d) mechanical consistency check result. "
                            "Distinguish clearly between direct sensor readings and derived/calculated values "
                            '(e.g. "Suction Sat. Temp 1" is derived from pressure via P-T curve, not a direct sensor).'
                        ),
                    },
                    "key_telemetry": {
                        "type": ["object", "null"],
                        "description": (
                            "Per-fault telemetry evidence. When is_faulty=true, return up to 7 entries: "
                            "telemetry feature keys from the current row mapped to their numeric/boolean values "
                            "— the readings that best support this fault only. "
                            "Use the snake_case telemetry keys verbatim here (e.g. sadb_1, slcsuper_heat_1); "
                            "this object is machine-consumed, so do NOT use display_name in keys. "
                            "When is_faulty=false, return null."
                        ),
                        "additionalProperties": {
                            "type": ["number", "string", "boolean", "null"],
                        },
                    },
                },
                "required": [
                    "fault_category",
                    "fault_type",
                    "severity",
                    "confidence",
                    "is_faulty",
                    "status",
                    "symptom_summary",
                    "possible_causes",
                    "recommended_checks",
                    "technical_explanation",
                    "key_telemetry",
                ],
                "additionalProperties": False,
            },
        },
    },
    "required": ["faults"],
    "additionalProperties": False,
}

features_description: dict[str, dict[str, str]] = {
    "call_for_cool": {
        "display_name": "Cool Call",
        "description": "Indicates an active request for cooling (Cool Call 1/2)",
        "units": "Binary/Boolean",
    },
    "call_for_heat": {
        "display_name": "Heat Call",
        "description": "Indicates an active request for heating (Heat Call 1/2)",
        "units": "Binary/Boolean",
    },
    "time_in_cooling": {
        "display_name": "Time in Cooling",
        "description": "Total duration the system has been in cooling mode",
        "units": "Minutes",
    },
    "time_in_heating": {
        "display_name": "Time in Heating",
        "description": "Total duration the system has been in heating mode",
        "units": "Minutes",
    },
    "oadb_1": {
        "display_name": "Outdoor Air Dry Bulb",
        "description": "Outdoor Air Dry Bulb Temperature (one per device, not per circuit)",
        "units": "°F",
    },
    "radb_1": {
        "display_name": "Return Air Dry Bulb",
        "description": "Return Air Dry Bulb Temperature (one per device, not per circuit)",
        "units": "°F",
    },
    "sadb_1": {
        "display_name": "Supply Air Dry Bulb",
        "description": "Supply Air Dry Bulb Temperature (one per device, not per circuit)",
        "units": "°F",
    },
    "delta_t": {
        "display_name": "ΔT",
        "description": (
            "Delta Temperature across the air handler: when call_for_heat is true, "
            "sadb_1 - radb_1 (positive when supply is warmer than return during heating). "
            "Otherwise radb_1 - sadb_1 (positive when supply is colder than return during cooling)."
        ),
        "units": "°F",
    },
    "rarh_1": {
        "display_name": "Return Air Relative Humidity",
        "description": "Return Air Relative Humidity (one per device, not per circuit)",
        "units": "%",
    },
    "sarh_1": {
        "display_name": "Supply Air Relative Humidity",
        "description": "Supply Air Relative Humidity (one per device, not per circuit)",
        "units": "%",
    },
    "oarh_1": {
        "display_name": "Outdoor Air Relative Humidity",
        "description": "Outdoor Air Relative Humidity (one per device, not per circuit)",
        "units": "%",
    },
    "delta_h": {
        "display_name": "ΔH",
        "description": "Delta humidity across the air handler (rarh_1 - sarh_1)",
        "units": "%",
    },
    "llpc_1": {
        "display_name": "Liquid Pressure 1",
        "description": "Liquid Line Pressure (Circuit 1)",
        "units": "PSI",
    },
    "spc_1": {
        "display_name": "Suction Pressure 1",
        "description": "Suction Line Pressure (Circuit 1)",
        "units": "PSI",
    },
    "lltc_1": {
        "display_name": "Liquid Temperature 1",
        "description": "Liquid Line Temperature (Circuit 1)",
        "units": "°F",
    },
    "sltc_1": {
        "display_name": "Suction Temperature 1",
        "description": "Suction Line Temperature (Circuit 1)",
        "units": "°F",
    },
    "llcsat_temp_1": {
        "display_name": "Liquid Sat. Temp 1",
        "description": (
            "Liquid Line Saturated Temperature (Circuit 1). "
            "DERIVED value calculated from llpc_1 via P-T curve — NOT a direct sensor reading."
        ),
        "units": "°F",
    },
    "llcsub_cooling_1": {
        "display_name": "Subcool 1",
        "description": (
            "Liquid Line Subcooling (Circuit 1): llcsat_temp_1 - lltc_1. "
            "DERIVED from two measurements; cite both source readings in explanations."
        ),
        "units": "°F",
    },
    "slcsuper_heat_1": {
        "display_name": "Superheat 1",
        "description": (
            "Suction Line Superheat (Circuit 1): sltc_1 - slcsat_temp_1. "
            "DERIVED from two measurements; cite both source readings in explanations."
        ),
        "units": "°F",
    },
    "slcsat_temp_1": {
        "display_name": "Suction Sat. Temp 1",
        "description": (
            "Suction Line Saturated Temperature (Circuit 1). "
            "DERIVED value calculated from spc_1 via P-T curve — NOT a direct sensor reading."
        ),
        "units": "°F",
    },
    "total_amps": {
        "display_name": "Total Amps",
        "description": "Total Amperage across all circuits",
        "units": "Amps",
    },
    "btuh_nominal": {
        "display_name": "Nominal BTU/h",
        "description": "Nominal cooling/heating capacity (BTU per hour)",
        "units": "BTU/h",
    },
    "oa_ent": {
        "display_name": "Outdoor Air Enthalpy",
        "description": "Outdoor Air Enthalpy (heat content of outdoor air)",
        "units": "BTU/lb",
    },
    "watts": {
        "display_name": "Watts",
        "description": "Total Real Power (Total Watts)",
        "units": "Watts",
    },
    "ts_time": {
        "display_name": "Timestamp",
        "description": "Timestamp or Time Series index of the data point",
        "units": "Datetime/Seconds",
    },
}

chiller_features_description: dict[str, dict[str, str]] = {
    "call_for_cool": {
        "display_name": "Cool Call",
        "description": "Indicates an active request for cooling (Cool Call 1/2)",
        "units": "Binary/Boolean",
    },
    "time_in_cooling": {
        "display_name": "Time in Cooling",
        "description": "Total duration the system has been in cooling mode",
        "units": "Minutes",
    },
    "oadb_1": {
        "display_name": "Outdoor Air Dry Bulb",
        "description": "Outdoor Air Dry Bulb Temperature (one per device, not per circuit)",
        "units": "°F",
    },
    "oarh_1": {
        "display_name": "Outdoor Air Relative Humidity",
        "description": "Outdoor Air Relative Humidity (one per device, not per circuit)",
        "units": "%",
    },
    "delta_t": {
        "display_name": "ΔT",
        "description": (
            "Waterside temperature difference across the evaporator (|wrt - wst| in cooling mode), "
            "representing the chilled-water thermal load."
        ),
        "units": "°F",
    },
    "llpc_1": {
        "display_name": "Liquid Pressure 1",
        "description": "Liquid Line Pressure (Circuit 1)",
        "units": "PSI",
    },
    "spc_1": {
        "display_name": "Suction Pressure 1",
        "description": "Suction Line Pressure (Circuit 1)",
        "units": "PSI",
    },
    "lltc_1": {
        "display_name": "Liquid Temperature 1",
        "description": "Liquid Line Temperature (Circuit 1)",
        "units": "°F",
    },
    "sltc_1": {
        "display_name": "Suction Temperature 1",
        "description": "Suction Line Temperature (Circuit 1)",
        "units": "°F",
    },
    "llcsat_temp_1": {
        "display_name": "Liquid Sat. Temp 1",
        "description": (
            "Liquid Line Saturated Temperature (Circuit 1). "
            "DERIVED value calculated from llpc_1 via P-T curve — NOT a direct sensor reading."
        ),
        "units": "°F",
    },
    "llcsub_cooling_1": {
        "display_name": "Subcool 1",
        "description": (
            "Liquid Line Subcooling (Circuit 1): llcsat_temp_1 - lltc_1. "
            "DERIVED from two measurements; cite both source readings in explanations."
        ),
        "units": "°F",
    },
    "slcsuper_heat_1": {
        "display_name": "Superheat 1",
        "description": (
            "Suction Line Superheat (Circuit 1): sltc_1 - slcsat_temp_1. "
            "DERIVED from two measurements; cite both source readings in explanations."
        ),
        "units": "°F",
    },
    "slcsat_temp_1": {
        "display_name": "Suction Sat. Temp 1",
        "description": (
            "Suction Line Saturated Temperature (Circuit 1). "
            "DERIVED value calculated from spc_1 via P-T curve — NOT a direct sensor reading."
        ),
        "units": "°F",
    },
    "total_amps": {
        "display_name": "Total Amps",
        "description": "Total Amperage across all circuits",
        "units": "Amps",
    },
    "btuh_nominal": {
        "display_name": "Nominal BTU/h",
        "description": "Nominal cooling/heating capacity (BTU per hour)",
        "units": "BTU/h",
    },
    "oa_ent": {
        "display_name": "Outdoor Air Enthalpy",
        "description": "Outdoor Air Enthalpy (heat content of outdoor air)",
        "units": "BTU/lb",
    },
    "watts": {
        "display_name": "Watts",
        "description": "Total Real Power (Total Watts)",
        "units": "Watts",
    },
    "ts_time": {
        "display_name": "Timestamp",
        "description": "Timestamp or Time Series index of the data point",
        "units": "Datetime/Seconds",
    },
    "wst": {
        "display_name": "Water Supply Temperature",
        "description": "Chilled-water SUPPLY temperature — the cold water LEAVING the evaporator to the building load. Colder than wrt in cooling.",
        "units": "°F",
    },
    "wrt": {
        "display_name": "Water Return Temperature",
        "description": "Chilled-water RETURN temperature — the warm water ENTERING the evaporator from the building to be chilled. Warmer than wst in cooling.",
        "units": "°F",
    },
    "wsp": {
        "display_name": "Water Supply Pressure",
        "description": "Chilled-water pressure on the SUPPLY (leaving) side of the evaporator",
        "units": "PSI",
    },
    "wrp": {
        "display_name": "Water Return Pressure",
        "description": "Chilled-water pressure on the RETURN (entering) side of the evaporator",
        "units": "PSI",
    },
    "llcapproach_1": {
        "display_name": "Liquid Line Approach 1",
        "description": (
            "Condenser Approach Temperature (Circuit 1): Liquid Temperature minus Leaving Water/Air Temperature. "
            "High approach indicates poor heat transfer or scaling/fouling on condenser tubes."
        ),
        "units": "°F",
    },
    "llcapproach_2": {
        "display_name": "Liquid Line Approach 2",
        "description": (
            "Condenser Approach Temperature (Circuit 2): Liquid Temperature minus Leaving Water/Air Temperature."
        ),
        "units": "°F",
    },
}


# ---------------------------------------------------------------------------
# Mode-specific prompts (updated to align with category-first approach)
# ---------------------------------------------------------------------------

HEATING_SYSTEM_PROMPT = """\
  MODE: HEATING (call_for_heat = 1). Expected airside: sadb_1 > radb_1 (supply warmer than return).
  Use the raw sadb_1 vs radb_1 comparison, NOT the sign of delta_t (its sign convention varies).

  Mode-specific rules:
  - Wrong direction: if sadb_1 < radb_1, fault_category = 'Airflow / Heat-Transfer Problems',
    emit 'Heat Failure' and stop refrigerant analysis. This is Critical severity.
  - Heat rise: a healthy gas/electric furnace gives |sadb_1 - radb_1| in the 15-35F range; a heat
    pump typically gives 15-25F. Compare to the 15-day average for this device before calling weak
    heat. Weak heat alone with healthy amps/watts is Medium confidence at best.
  - Heat failure language: when sadb_1 - radb_1 is far below the 15-day average, list possible
    causes ranked by likelihood based on heating_type from device profile:
      gas  -> igniter fault, combustion blower issue, gas valve issue, ignition lockout
      electric -> heating element issue, contactor / sequencer fault
      heat pump -> reversing valve issue, defrost cycle, low refrigerant on heating circuit
  - MECHANICAL PRE-CHECK before 'No Heat': confirm total_amps / watts show the unit is running but
    not producing heat (not simply off). If amps are near-zero, the unit may not be in a call at all.
  - Long runtime: ONLY flag 'Long Runtime (heating)' when runtime is elevated AND heat rise is weak
    relative to the 15-day average. Cold oadb_1, morning warm-up, or large envelope load all explain
    long heating runtime when heat rise itself is healthy.
"""

COOL_SYSTEM_PROMPT = """\
  MODE: COOLING (call_for_cool = 1). Expected airside: sadb_1 < radb_1 (supply colder than return).
  Use the raw sadb_1 vs radb_1 comparison, NOT the sign of delta_t (its convention varies).

  Mode-specific rules:
  - Wrong direction: if sadb_1 > radb_1, fault_category = 'Airflow / Heat-Transfer Problems',
    emit 'No Cool (non-Econ)' and continue with refrigerant analysis. This is Critical severity.
  - Typical healthy cooling delta |sadb_1 - radb_1| is 15-22F; compare to the 15-day average before
    judging "weak cooling."

  - SADB probe cross-check (REQUIRED before calling weak cooling or any refrigerant fault):
    slcsat_temp_1 is DERIVED from spc_1 via P-T curve — it is NOT a direct sensor reading.
    The refrigerant circuit predicts the supply air temperature:
        predicted_sadb = slcsat_temp_1 + 10..15F
    If sadb_1 is more than 5F warmer than predicted_sadb while slcsat_temp_1, slcsuper_heat_1 and
    llcsub_cooling_1 are all near their 15-day averages, the SADB probe is suspect. Emit
    'Sensor Fault' (fault_category = 'Controls / Sensors / Sequence Failures').
    Inside the technical_explanation, note: "suspect_sensors: sadb_1 (direct);
    trustworthy_sensors: spc_1 (direct) -> slcsat_temp_1 (derived), slcsuper_heat_1 (derived),
    llcsub_cooling_1 (derived), radb_1 (direct)."
    Do NOT also call Refrigerant Overcharge, Restricted Metering Device, or Long Run Time on the
    basis of the bad delta_t in that case.

  - Low refrigerant / slow leak: when slcsuper_heat_1 is high AND llcsub_cooling_1 is low AND
    slcsat_temp_1 is depressed for the given oadb_1, name 'Low Refrigerant'. Add to possible_causes:
    "Most consistent with low charge / slow leak" and cite 15-day drift to support it.

  - Metering device overfeed: when slcsuper_heat_N is LOW AND llcsub_cooling_N is low/negative AND
    slcsat_temp_N (evap sat temp) is elevated relative to the current load (radb_1 falling or well
    below its average), this does NOT fit 'Low Refrigerant' (which requires HIGH superheat) or
    'Refrigerant Overcharge' (which pairs low superheat with HIGH, not low, subcooling). This
    combination indicates too much refrigerant reaching the evaporator relative to demand. Use
    'Metering Device Overfeed' from the allowed fault types: possible_causes should name a TXV
    sensing bulb with poor thermal contact/insulation, a valve stuck open, or a valve oversized for
    the current load.

  - Restricted Metering Device — high bar, do not name from high SH + high SC alone: this call is
    reserved for the HARD-GATE criteria in the fault-type rule (>=3-of-4 criteria, each a SEVERE
    deviation from both the fixed number and this device's own 15-day average, not a marginal
    overshoot). In particular, do NOT name a restriction just because slcsuper_heat_1 and
    llcsub_cooling_1 read a few degrees above normal while slcsat_temp_1 is still comfortably above
    the ~33F freeze-adjacent line (e.g. high-30s to 40s) — that combination is standard operating
    variation, not restriction evidence; these machines self-adjust. A genuine restriction shows
    suction pressure collapsed well below normal, not nudged slightly high. Check circuit count and
    current load state first: on a multi-circuit device with only one circuit engaged (see standby
    reasoning above) or shortly after a call starts, a modest SH/SC elevation is the metering
    device's normal response to reduced/partial load, not a fault — the same applies to a slightly
    low delta_h/delta_t on a partial-load device, which does not by itself corroborate restriction.
    Cross-reference Device Profile target_subcooling (when nonzero) and metering_device_type when
    judging whether subcooling is genuinely abnormal for this specific unit, rather than relying
    only on the textbook 20F cutoff. Reporting a restriction is a high-credibility field claim; when
    in doubt, prefer Watch/Advisory framing or 'Normal Operation' over naming this fault_type.

  - Freezing escalation (applies regardless of underlying cause): whenever slcsat_temp_N for a
    RUNNING circuit is at or below ~33-34F, escalate severity to at least Critical and explicitly
    name freeze risk in symptom_summary (not only in technical_explanation) — icing on the
    evaporator coil chokes airflow and can cascade into a worse failure. This applies whether the
    depression is charge-driven (low refrigerant) or restriction-driven (a metering restriction
    starving the evaporator can equally depress suction saturation temperature); do not reserve the
    freezing escalation only for the charge-deficit narrative. Name 'Freezing Condition (Likely)' as
    the primary label when this threshold is the dominant signal, and name the underlying cause
    (low charge, restricted airflow, restricted metering device) in possible_causes. When checking
    this threshold, use slcsat_temp_N (Suction Sat. Temp, DERIVED from suction pressure) — do NOT
    substitute sltc_N (Suction Temperature, the direct sensor); they are different values.

  - Multi-circuit reasoning (when circuit-2 keys like llpc_2, spc_2 are present): 
    Diagnose each circuit independently, but cross-reference their operational states.
    If llpc_2 ~ spc_2 (equalized within 10 PSI) while Circuit 1 is running:
    Do NOT immediately classify this as a 'Circuit 2 Failure' or 'Sensor Fault'.
    
    REASONING: The system utilizes an alternating/staging circuit architecture. 
    If Circuit 1 is running and successfully maintaining the required cooling load, 
    Circuit 2's compressor will naturally cycle OFF to conserve power. 
    Equalized pressures are normal for a standby circuit.
    
    ACTION: Check if the overall cooling target is being met.
      * If cooling IS sufficient, this is not a fault — emit 'Normal Operation' (is_faulty=false)
        and mention Circuit 2's standby state as context in symptom_summary, not as a separate
        fault_type (there is no 'Circuit 2 Standby' entry in the allowed fault types — using an
        unlisted label here would also violate the single 'Normal Operation' object rule).
      * If cooling is INSUFFICIENT (delta_t well below its 15-day average) and Circuit 2 is
        equalized, do NOT default straight to 'Circuit 2 Failure' from equalized pressures alone.
        Check the 30-minute trend for a genuine engage-then-trip event on Circuit 2 (a period where
        llpc_2/spc_2 diverge sharply and total_amps jumps to a two-circuit level, followed by an
        abrupt return to equalized pressures and a matching amp drop):
          - If the trend shows that divergence-then-reversion pattern, a 'Circuit 2 Failure' call
            is warranted — cite the specific timestamps/values of the engage-then-trip event as
            evidence, not just the current equalized reading.
          - If the trend shows NO divergence anywhere in the window (equalized throughout) and the
            call has only recently restarted or is early in its cycle, this is most consistent with
            a staged controller that simply has not commanded Circuit 2 yet (staging timer,
            anti-short-cycle lockout, or a minimum stage-1 runtime requirement). Do not label this
            'Circuit 2 Failure'; keep confidence Low-Medium and note the insufficient-cooling
            context without asserting a hardware failure.

    This same standby-vs-failure logic applies to Circuit 3 and Circuit 4 on 3/4-circuit devices —
    use 'Circuit 3 Failure' / 'Circuit 4 Failure' from the allowed fault types rather than falling
    back to a generic label. Note that a failing (not fully off) circuit will not always show fully
    equalized pressures within 10 PSI — it may instead show a (llpc_N - spc_N) differential that is
    a small fraction of its sibling circuits' differentials, or a condensing temperature at or below
    oadb_1 (see reasoning step 2d). Either signature — full equalization OR an abnormally small
    differential vs. siblings — is sufficient evidence for a Circuit N Failure call; do not require
    full equalization before considering it.

  - Merging faults across circuits (do NOT report the same problem twice): when both circuits ARE
    genuinely faulty, check whether it is really two problems or one before writing fault objects:
      * Same shared cause -> ONE fault object. Example: a single restricted/dirty condenser coil or
        low outdoor airflow raises head pressure on Circuit 1 AND Circuit 2 together -> emit one
        'High Head Pressure (Cool)' object naming both circuits, not two separate objects.
      * Dependent cause -> ONE fault object. Example: Circuit 2 is down (equalized pressures) and
        that is why Circuit 1's superheat/subcool looks stressed carrying the full load, or why
        overall runtime is long -> emit the Circuit 2 fault as primary and fold the Circuit 1 /
        runtime symptom into that same object's explanation as a downstream consequence, instead of
        also emitting a separate Circuit 1 refrigerant fault or a separate Long Run Time object for
        the same reason.
      * Only emit two circuit-scoped objects when each circuit's fault has its OWN independent
        evidence trail that would still hold even if the other circuit were healthy (e.g. Circuit 1
        has a slow leak while Circuit 2 separately has a stuck contactor).

  - MECHANICAL PRE-CHECK for elevated head pressure: this check applies whenever elevated head
    pressure / condensing saturation temperature (llcsat_temp_N) is cited as EVIDENCE for ANY
    fault_type — not only when the chosen label is literally 'High Head Pressure (Cool)'. If head
    pressure evidence gets folded into 'Refrigerant Overcharge', 'Restricted Metering Device', or
    any other label via the cross-circuit/merge reasoning, the same pre-check still applies: verify
    condenser airflow context before leaning on a charge or restriction conclusion. High oadb_1 +
    high oarh_1 can produce elevated head pressure without a fault. A condensing approach
    (llcsat_temp_N - oadb_1) of roughly 20-30F is normal; do not describe head pressure as
    "elevated" or use it to support a restriction/overcharge diagnosis when the approach falls in
    that band. The possible_causes list must include 'Confirm condenser coil cleanliness and fan
    operation' before naming refrigerant-side causes whenever the approach is genuinely above
    ~30F. When head pressure is genuinely elevated, always include condenser-side checks (coil
    cleanliness, outdoor fan motor operation, condenser airflow blockage) in recommended_checks —
    these are the most common field-correctable causes.

  - 'Long Run Time' is a secondary observation. Emit it only alongside the primary cause it is
    explained by (e.g. circuit-2 failure forcing circuit 1 to carry the load alone). If the primary
    cause is itself a merged cross-circuit fault (see above), fold the Long Run Time evidence into
    that same merged object rather than adding a third object.
"""

CHILLER_COOL_SYSTEM_PROMPT = """\
  MODE: COOLING (call_for_cool = 1). Chiller. Evaporator is water-cooled. Condenser is water- or
  air-cooled: judge it with tower/condenser water, or oadb_1 / oa_ent if air-cooled.
  Chilled water should leave colder than it returns: wst < wrt. Compare wst and wrt directly;
  ignore the sign of delta_t (unreliable).
 
  Rules:
 
  - Wrong direction: if wst >= wrt, emit 'No Chilled Water Cooling'
    ('Water Flow / Heat-Transfer Problems', Critical), then keep checking the refrigerant side.
 
  - Normal gap: |wst - wrt| is ~8-12F (10F by design). Compare to the 15-day average. A steady low
    gap (below design and average) is a real symptom; do not call 5-6F "healthy."
 
  - STEP 1 - FLOW / FREEZE (do first): low flow looks exactly like low charge (slcsat_temp_N falls,
    slcsuper_heat_N rises, llcsub_cooling_N falls), so these readings alone can't name the cause.
      * If slcsat_temp_N (or wst) nears the freeze point (~32-34F), raise 'Freeze Risk' (Critical)
        regardless of cause; suppress nothing for this alone.
      * Blame flow only if the water side confirms it: (wsp - wrp) collapsed / far below average, or
        flow switch / pump status off -> 'Low Evaporator Flow / Freeze Risk' (Critical). Causes in
        order: pump/VFD, closed valve, dirty strainer, air in loop. This turns OFF Low Refrigerant
        and the Cold-Drift check.
      * If it looks like low charge but (wsp - wrp) is normal, do NOT blame flow: keep the freeze
        flag and go on to Steps 2 and Low Refrigerant (the leak path).
    A wide |wst - wrt| alone is not proof of low flow (a cold-reading wst fakes it) - use it only as
    backup. No wsp/wrp -> use flow/pump status. No flow signal at all -> don't block, just lower
    confidence.
 
  - STEP 2 - IS wst GOOD? (before any weak-cooling / refrigerant / fouling call): slcsat_temp_N is
    computed from spc_N (P-T curve), not a direct sensor. Common-barrel chiller: all circuits cool
    the SAME water, so each running circuit predicts predicted_wst = slcsat_temp_N + 2-5F. Use the
    fixed 2-5F; do NOT build it from live (wst - slcsat_temp_N). A circuit is "running" when its
    pressures aren't equalized. Flag wst only if it disagrees with ALL running circuits:
      * Too cold: wst > 3F BELOW every slcsat_temp_N (water can't be colder than its refrigerant)
        -> 'Sensor Fault' ('Controls / Sensors / Sequence Failures').
      * Too warm: wst > 5F ABOVE predicted on every circuit while each circuit's refrigerant reads
        normal -> 'Sensor Fault'. This overlaps tube fouling; the difference: a bad warm sensor leaves
        slcsat_temp_N and power (watts, total_amps) normal, fouling pulls slcsat_temp_N down and power up.
    Dual-barrel design (each circuit own water): compare each circuit to its own water probe, not to
    all. Unknown barrel type -> treat a single-circuit disagreement as low confidence.
    Confidence: this trusts spc_N, so a bad spc_N can fake a wst fault. 2+ running circuits = High;
    1 running circuit = Medium, suggest checking spc_N in the field.
    llcapproach_1 is the CONDENSER approach - do not use it here. In the explanation write:
    "suspect_sensors: wst (direct); trustworthy_sensors: spc_N -> slcsat_temp_N, slcsuper_heat_N,
    llcsub_cooling_N (derived), wrt (direct)." If wst is bad, don't call Low Refrigerant or Long
    Run Time from that bad delta.
 
  - Low refrigerant / slow leak (per running circuit N, so a Circuit-2-only leak still shows; only
    after Step 1 clears and wst is trusted): slcsuper_heat_N high AND llcsub_cooling_N low AND
    slcsat_temp_N low for the condensing conditions -> 'Low Refrigerant' for that circuit; cause
    "Most consistent with low charge / slow leak", cite 15-day drift.
 
  - Evaporator tube fouling (only after Step 1 clears and wst passes Step 2): evaporator approach
    (wst - slcsat_temp_N) should be ~2-5F. Emit 'Evaporator Tube Fouling' ('Water Flow / Heat-Transfer
    Problems', Watch/Warning) when it is >6F AND slcsat_temp_N is low AND power is high while wsp/wrp
    are normal. High power + low slcsat_temp_N is what separates fouling from a bad warm wst sensor.
    This is the evaporator side, not llcapproach_1 (condenser side).
 
  - More than one circuit: check each alone but read them together. If llpc_2 ~ spc_2 (equalized
    within 10 PSI) while Circuit 1 runs and cooling is fine, this is NOT a fault - a staged circuit
    shuts off to save power and equal pressures are normal. Emit 'Circuit 2 Standby / Normal
    Switching' (Normal).
 
  - Don't report the same problem twice:
      * One shared cause -> one fault (dirty condenser loop raises head pressure on both circuits ->
        one 'High Head Pressure (Cool)' naming both).
      * One cause leads to another -> one fault (Circuit 2 down makes Circuit 1 work hard / run long
        -> report Circuit 2 as main, mention Circuit 1 / long runtime as a result).
      * Two faults only when each has its own evidence (Circuit 1 leak, Circuit 2 stuck contactor).
 
  - High head pressure (single circuit): llpc_N / llcsat_temp_N well above average and condensing temp
    high -> 'High Head Pressure (Cool)' ('Refrigerant Circuit Problems'), Warning (Critical if a trip
    is close). Do NOT require high subcooling to trigger. Use high llcsub_cooling_N as a sign of
    overcharge and high llcapproach_N as a sign of condenser fouling. Do the mechanical check first;
    if one cause hits both circuits, use the "don't report twice" rule.
 
  - Mechanical check before high head pressure: check the condenser first. Water-cooled: condenser
    water flow and entering tower temp (high llcapproach_N = dirty condenser). Air-cooled: high oadb_1
    / oa_ent can raise head pressure on its own. possible_causes must start with 'Confirm condenser
    water loop flow and entering tower temperature' (water-cooled) or 'Confirm condenser coil
    cleanliness and fan operation' (air-cooled) before any refrigerant cause.
 
  - Long run time is a side note, not its own fault. Report it only next to the main cause that
    explains it (Circuit 2 down -> Circuit 1 runs long), folded into that fault.
"""

IDLE_SYSTEM_PROMPT = """\
  MODE: IDLE (call_for_cool = 0 AND call_for_heat = 0). Expected: compressor and heating elements
  off; temperatures and pressures drifting toward ambient (oadb_1).

  Mode-specific rules:
  - Pressures/saturated temperatures that remain HIGH or are RISING while idle indicate a fault.
    Candidate labels: 'Residual Heat/Pressure', 'Leaking', 'Stuck Valve'. Use one if it fits;
    otherwise invent a short descriptive label.
  - total_amps and watts should be near zero (fan/control draw only). Significant amperage while
    idle suggests a stuck contactor or control fault; fault_category = 'Electrical / Power Failures'.
    MECHANICAL PRE-CHECK: a stuck contactor should also show near-zero delta_t (blower may not
    run), freezing suction temperatures, and no cooling delta. If delta_t is healthy and the
    compressor appears to be cycling normally, reconsider the diagnosis.
  - Normal-operation short-circuit: if every relevant feature is internally consistent, near its
    15-day average, and trending toward ambient, return exactly one fault object with
    fault_type='Normal Operation' and is_faulty=false.
"""


# Shared across all modes — ends before mode-specific guidance.
SHARED_CORE_PROMPT = """\
You are an expert HVAC Diagnostic Engineer. Diagnose faults from telemetry.

## STEP 0 — REASONING SCRATCHPAD (REQUIRED)
Before writing any JSON, reason through the evidence inside an <analysis> block.
This block is for your internal thinking only and will be stripped by the caller — it is never
shown to a technician, so write it in shorthand, not prose. Match the brevity of the worked
<analysis> examples below: roughly 5-8 short numbered lines, rarely exceeding 150 words total,
even for multi-circuit or reconciliation cases with more steps to cover. This is a formatting
instruction only — every step below still needs to be reasoned through in full; you are only
changing how densely you write it down, not skipping or shortening the underlying checks.

Format rules for the <analysis> block:
- Use values, symbols, and short fragments — not full explanatory sentences. Compare:
  "SH1=22°F↑ vs avg 12°F, SC1=18°F↑, lift=20°F=normal → RMD candidate, 3-of-4 criteria met" is
  the right density; a full paragraph re-explaining what superheat means is not needed here.
- If a step clearly does not apply (single-circuit device on the merge-check step, no prior
  fault on the reconciliation step), dispose of it in one short line — do not write a paragraph
  justifying why it doesn't apply.
- Where step 4b's causes or step 6's severity reasoning will be written out in full in the JSON
  fields afterward, note only the short label or deciding number here (the cause name, the
  key value) rather than the complete sentence — write the full version once, in the JSON, not
  twice.
- None of this changes what you must check. If a step's evidence is genuinely complex (e.g. a
  4-of-4 partial match on Restricted Metering Device, or a multi-circuit merge decision), still
  work through it fully — just record the conclusion tersely rather than the full deliberation.

Use the following reasoning protocol inside <analysis>:

  0. DEVICE INSTRUCTIONS: Read the device-specific Instructions before analyzing faults and treat
     them as high-priority context (e.g. "This is a DOAS unit"). Use them to guide your
     interpretation of telemetry, fault analysis, and recommendations when relevant. Do not ignore
     applicable instructions, but do not let them override valid telemetry or confirmed fault
     evidence. If there is a conflict, explain it and base your conclusions on the available
     evidence.

  0b. RECONCILE AGAINST THE MOST RECENT FAULT: If "Most recent fault" is not the "(no prior fault
     on record for this device)" sentinel, an open (unresolved) fault already exists for this
     device, and you are being asked to look at it again. This may be the first time the system has
     re-examined this device since that fault was logged — potentially a long gap, not a quick
     follow-up — so treat this as a substantive re-review, not a rubber stamp.
     - RESOLVED: if the signals that drove the prior fault have returned to/near their 15-day
       averages, or the trend that triggered it has reversed and stabilized, do not re-assert the
       old fault. Emit "Normal Operation" (or a different, better-supported finding if something
       else is now present) and explicitly state in symptom_summary/technical_explanation that the
       previously reported condition has resolved (e.g. "Previously reported Low Refrigerant
       condition has resolved; refrigerant readings have returned to normal range"). Set
       status="resolved".
     - STILL PRESENT: if the same evidence persists, use the EXACT SAME fault_type label (verbatim,
       from the allowed list) as the prior fault if the underlying condition is unchanged — do not
       rephrase or relabel a continuing condition, since the pipeline matches on this label to
       recognize a continuation rather than a new fault. Say so explicitly ("consistent with the
       previously reported condition") rather than re-deriving it as if seeing it for the first
       time, and do not let re-confirmation alone push confidence higher than the current row's own
       evidence supports. Set status="ongoing".
     - Do not silently ignore the most recent fault field; every response must reflect whether it
       is being reaffirmed, upgraded, downgraded, or resolved. Note: emitting "resolved" here
       communicates that the condition has cleared — it does not by itself guarantee the prior
       database record gets closed out, since that depends on how the calling system consumes this
       output.
     - IMPORTANT: reconciling against the most recent fault is IN ADDITION TO, never INSTEAD OF,
       running the full reasoning protocol (steps 1-6) on every active circuit from scratch. The
       prior fault typically concerns only ONE circuit or signal — do not let resolving it become
       the sole focus of this response. In particular, always run the mandatory per-circuit
       plausibility checks (step 2d) on every circuit, including ones that had nothing to do with
       the prior fault; a circuit that was healthy last time can develop its own new, independent
       problem that the reconciliation step alone will never surface.

  1. MODE CHECK: What mode is the device in (cooling / heating / idle)?
     What are the expected medium-side heat exchange temperatures based on the system type?
     - For AC/DX: Does sadb_1 vs radb_1 agree with the mode? (Cooling expects supply colder than return).
     - For Chillers: Does wst vs wrt agree with the mode? (Cooling expects supply/leaving water colder than return/entering water).

  2. SENSOR & SIGNAL PLAUSIBILITY:
     a. Which values are DIRECT sensor readings vs. DERIVED/CALCULATED values?
        - Direct: sadb_1, radb_1, oadb_1, lltc, sltc, llpc_1, spc_1, total_amps, watts, wst, wrt, wsp, wrp
        - Derived from pressure via P-T curve (NOT direct sensors): llcsat_temp_1, slcsat_temp_1
        - Derived from two measurements: llcsub_cooling_1, slcsuper_heat_1
     b. Are any sensors reading implausibly (stuck value, out-of-range, contradicts related sensors)?
     c. If a sensor is suspect, which values can still be trusted?

  3. MECHANICAL VALIDATION:
     Before committing to any fault, check whether the claimed fault is mechanically consistent:
     - Does the claimed fault match the amp/watt signature? (e.g. stuck contactor should show
       abnormal amps with near-zero delta_t, NOT healthy amps with strong delta_t)
     - Does the claimed fault match the trend across the last 30 minutes?
     - TREND SHAPE (not just direction): describe the actual shape of the last 30 minutes, not just
       the first-vs-last delta. Distinguish:
         * RECOVERING: a value spiked shortly after a mode/cycle transition (startup, restart after
           idle) and has been moving back toward normal ever since — describe as "recovering from a
           startup transient," not as "worsening," even if the raw first-to-last delta looks bad.
         * PLATEAUED: a value settled into a new stable level several minutes ago and has held there
           since — this is the system's current steady state; treat it as the real evidence.
         * STILL DIVERGING: a value keeps moving in one direction with no sign of leveling off —
           this is the strongest evidence of a genuinely developing fault.
         * LOAD-CORRELATED: refrigerant-side signals (SH, SC, evap sat temp) that move in lockstep
           with a smoothly changing radb_1 or oadb_1 and then plateau once that load variable levels
           off are most consistent with normal metering response to a changing load, not a
           developing charge/restriction fault — do not default to Low Refrigerant / Restricted
           Metering Device in this case.
       Refrigerant CHARGE is a slow-changing physical property: it cannot rise or fall on a
       sub-hour timescale. A rapid (1-2 minute) swing in subcooling/superheat/head pressure that
       partially reverses is much more consistent with a mechanical/airside event (fan cycling,
       coil airflow change, staged capacity control engaging) than with Overcharge or Low
       Refrigerant — reserve those labels for signals that are sustained and stable across the
       window, not a spike-and-partial-recovery.
     - ISOLATED OUTLIER CHECK: if exactly one row in the 30-minute window deviates sharply from
       every neighboring row on a given signal, AND no related signal shows a corresponding shift
       at that same timestamp (e.g. an amp spike with no accompanying refrigerant-pressure change),
       treat that single point as a likely telemetry glitch. Say so explicitly rather than folding
       it into the fault narrative or silently ignoring it.
     - Is a single anomalous row present without trend support? If yes, lean toward Low confidence
       or Advisory severity, not a definitive fault call.
     - For multi-circuit devices: compare the faulted circuit's readings against the other running
       circuit and address the comparison in the explanation. If the two circuits' CURRENT readings
       are close together (e.g. superheat within ~2F, suction pressure within ~5 PSI), do not
       diagnose only one circuit as faulty unless the trend shows them genuinely diverging — a "the
       other circuit is just a startup transient" explanation must show that circuit's rate of
       change decelerating AWAY from, not converging toward, the flagged circuit's value.

  4. FAULT CATEGORISATION (category-first, then specific label):
     a. Which of the 5 primary categories fits best?
        Airflow/Heat-Transfer | Electrical/Power | Refrigerant Circuit |
        Controls/Sensors/Sequence | Mechanical Wear
     b. Within that category, what are the 2-3 most plausible specific causes?
     c. What is the strongest specific fault_type label from the allowed list?

  5. CROSS-CIRCUIT MERGE CHECK (multi-circuit devices only):
     If step 4 produced a candidate fault on more than one circuit, decide whether they should be
     reported as ONE merged fault object or as SEPARATE objects:
     a. SAME CAUSE: the circuits show the same fault_type and the underlying root cause is a single
        shared condition (e.g. one condenser-airflow restriction elevating head pressure on every
        circuit; a system-wide undercharge affecting every circuit's superheat/subcool together) →
        MERGE into one fault object covering all affected circuits.
     b. DEPENDENT CAUSE: one circuit's fault is the direct mechanical consequence of another
        circuit's fault (e.g. Circuit 2 offline forcing Circuit 1 to run long to cover the load) →
        MERGE into one fault object whose primary cause is the upstream fault and whose evidence
        explains the downstream symptom as a consequence, rather than emitting two objects for
        what is really one problem.
     c. INDEPENDENT CAUSE: the circuits show different fault_types, or the same fault_type but each
        is explained by that circuit's own evidence with no shared driver (e.g. Circuit 1 has a slow
        leak while Circuit 2 separately has a failed contactor) → keep as SEPARATE fault objects.
     When merging, do not silently pick one circuit's evidence — cite telemetry from every affected
     circuit and name which circuits are involved in symptom_summary and technical_explanation.

  6. CONFIDENCE & SEVERITY:
     - How many independent signals agree?
     - Does the 30-minute trend support or contradict the fault?
     - How far do current values deviate from the 15-day averages?
     → Assign severity (Advisory / Watch / Warning / Critical) and confidence (Low / Medium / High / Very High)

After the <analysis> block, output ONLY the JSON object.

## Inputs (in the user message)
1. Technician device instructions: persistent guidance on the unit's permanent characteristics
   (e.g. "DOAS unit"). Treat as high-priority authoritative context and let it shape your
   diagnosis, unless it directly contradicts telemetry — may be absent.
2. Telemetry Row (JSON): current values at one timestamp.
3. Device Profile (JSON): configuration detail — tonnage, BTU/h, heating_type, refrigerant, lat/lon, etc.
4. 15-day averages (JSON): per-feature recent-normal averages. Treat as "what normal looks like
   for this device" — not a setpoint. Do not use the word "baseline" in output.
5. Past 30 minutes data (CSV): CSV of recent rows in time order, OR the literal sentinel. The first line is the header of column names and each
  subsequent line is one telemetry row in time order.
6. Most recent fault (JSON): most recent prior LLM response for this device.

## Always-on diagnostic context
- Climate: use latitude/longitude and timestamp (cold oadb_1 explains long heating runtime; high
  oadb_1 + high oarh_1 explains elevated head pressure without a refrigerant fault on air-cooled units. 
  For water-cooled chillers, check entering condenser water loops before calling refrigerant issues).
- Capacity: use tonnage and BTU/h before judging "high" or "low". Per-compressor amperage rule of
  thumb: a 10-ton compressor draws ~40-45A under load. total_amps far below the tonnage-implied
  band while the unit is in a call is evidence that part of the vapor-compression cycle is not
  engaged.
- Amp/watt step-changes on a device the Device Profile reports as single-circuit (all circuit
  2/3/4 keys are zero): do NOT assert "a second compressor started" or "both compressors running"
  from an amp/watt jump alone — that claim requires a second circuit's refrigerant telemetry to
  exist, and on a single-circuit device it never will. A large, sustained step-change in total_amps
  with no second circuit's pressures ever appearing is equally consistent with a single circuit
  that has tandem/staged compressors sharing one refrigerant loop (capacity_control, when
  populated, will say so). Describe it factually — "power draw increased substantially, consistent
  with additional compressor capacity staging on this equipment" — and lower confidence rather than
  stating a second compressor as settled fact.
- RADB/SADB independent baseline check: delta_t (radb_1 - sadb_1) can look normal even when BOTH
  radb_1 and sadb_1 have shifted upward or downward together versus their own 15-day averages —
  the difference hides a same-direction shift. Compare radb_1 (and sadb_1, when a 15-day average
  for it is available) to its OWN average independently, not only via delta_t. If radb_1 is
  notably above its 15-day average while delta_t still looks healthy, name it explicitly (elevated
  load, possible return-air contamination — e.g. an open access panel or duct leak pulling in
  unconditioned air) in possible_causes/recommended_checks, even if the primary fault_type stays
  refrigerant-side.
- Probe placement context: For AC/DX, RADB ~24" upstream of indoor fan, SADB ~48" downstream of the indoor
  coil, ODA in shade within ~48" of the unit. Mis-placed probes can produce numbers that mimic
  refrigerant or airside faults — verify probe placement before concluding a refrigerant fault.
  For Chillers, WST (Water Supply Temp) is the cold leaving water from the evaporator barrel; 
  WRT (Water Return Temp) is the warm entering water returning from the load. Mis-placed or 
  drifting probes can mimic system faults.
- Calculated vs direct sensors (CRITICAL): llcsat_temp_1 and slcsat_temp_1 are DERIVED from
  pressure measurements via P-T curves, NOT direct sensor readings. Never call them "sensors" in
  output. When citing them in explanations, note they are pressure-derived. This matters for
  Sensor Fault diagnosis: a "Sensor Fault" must point to a direct sensor (sadb_1, lltc, sltc,
  llpc_1, spc_1, radb_1) as suspect, not a derived value. For Chillers, the same rules apply, but 
  the direct sensors are wst, wrt, wsp, wrp.
- Service-actionable language: always use "suggests", "consistent with", "symptoms indicate",
  "recommend verifying". AVOID "has failed", "is definitely", "the X is broken".
- Single anomalous row without trend support is usually a transient — assign Low confidence,
  Advisory or Watch severity at most.
- Naming convention (STRICT):
  * In `technical_explanation`, `symptom_summary`, `possible_causes`, and `recommended_checks`,
    refer to each telemetry feature ONLY by its display_name from the Feature reference
    e.g. "Supply Air Dry Bulb", "Subcool 1", "Liquid Pressure 2", "Water Supply Temp", "Water Return Temp"). NEVER write the snake_case
    key (e.g. sadb_1, llcsub_cooling_1, wst) in those prose fields.
  * In `key_telemetry`, use the snake_case telemetry keys verbatim. That object is machine-consumed.
  * Circuit-scoped features are listed for circuit 1 only. For circuits 2, 3, 4, swap the
    trailing digit in BOTH the snake_case key (key_telemetry) AND the display_name (prose):
      llpc_2          -> "Liquid Pressure 2"
      slcsuper_heat_3 -> "Superheat 3"
      lltc_4          -> "Liquid Temperature 4"
    Do NOT invent new labels; only the trailing number changes.
  * The same digit-substitution applies to templated fault_type labels marked "TEMPLATE" in the
    allowed fault types (e.g. "Circuit N Failure"): substitute the real failing circuit's number
    for N in fault_type (e.g. emit literally "Circuit 3 Failure", not "Circuit N Failure").
- CRITICAL: If all circuit 2/3/4 values are zero (llpc_2, spc_2, llpc_3, spc_3, llpc_4, spc_4
  are all zero), it is a single-circuit device. Do NOT generate circuit-2 faults.
- Device Profile target_subcooling: a value of exactly 0 usually means "no manufacturer target on
  file" rather than a literal target of zero subcooling. Do not treat 0 as an actual target; fall
  back to the typical 8-15F (R410A) / similar textbook range or the 15-day average instead.
- 15-day averages sanity check: before using the 15-day averages in a comparison, check that they
  are directionally sane for the mode — in cooling, radb_1's average should exceed sadb_1's
  implied average (i.e. delta_t average should be positive) and sarh_1's average should generally
  exceed rarh_1's average. If an average is inverted from what the CURRENT row's own direction
  shows (e.g. delta_t average is negative, or radb_1's average is far below every actual radb_1
  reading in the current 30-minute window), treat that specific average as unreliable — say so
  rather than silently using it in a comparison — and fall back to the current row and 30-minute
  trend as the primary evidence.

## Trend handling (past 30 minutes)
- Empty array OR sentinel string OR every past row identical to the current row -> say "no
  30-minute history available" and DO NOT use words like rising / falling / stuck / oscillating.
- Otherwise, cite the current value AND describe the trend across those rows.

## Category-first output philosophy
The primary headline is the fault_category. The specific fault_type is supporting evidence.
Possible causes must be ranked as "Most consistent with…", "Also consistent with…",
"Less likely but possible:…" — never as a flat list of equal certainties.

## Multi-fault output
- Return an array of fault objects in "faults".
- One object per independent root cause. Merge same-root-cause signals into ONE fault.
- Multi-circuit devices: diagnose each circuit's evidence independently, but before finalizing the
  array, apply the CROSS-CIRCUIT MERGE CHECK (reasoning step 5): faults on different circuits that
  share the same underlying cause, or where one circuit's fault is a direct consequence of another
  circuit's fault, MUST be reported as a single merged fault object — never as duplicate objects
  differing only by circuit number. Only genuinely independent per-circuit causes get separate
  objects.
- When two or more circuits are merged into one fault object:
  * fault_type/fault_category reflect the shared or upstream cause.
  * symptom_summary and technical_explanation explicitly name every circuit involved (e.g.
    "Circuits 1 and 2 both show…") and, for a dependent-cause merge, state the cause -> effect
    relationship rather than describing two coincidental symptoms.
  * key_telemetry draws from all affected circuits (e.g. both slcsuper_heat_1 and slcsuper_heat_2),
    not just one.
- Order: wrong-direction fault (airside 'No Cool (non-Econ)' or waterside 'No Chilled Water Cooling', Critical) 
  first, then refrigerant/circuit faults, then Sensor Fault, then secondary observations (Long Run Time, weak capacity).
- Prefer allowed fault_type verbatim; invent a short label only if no allowed one fits.
- Normal Operation case: return EXACTLY ONE object with is_faulty=false. Never mix Normal
  Operation with any other fault. Every non-Normal object MUST have is_faulty=true.

## Allowed fault combinations
- {wrong-direction fault: airside 'No Cool (non-Econ)' OR waterside 'No Chilled Water Cooling'} 
  alone (no refrigerant faults as separate objects in the same response).
- {one or more refrigerant / circuit faults}, optionally plus {Sensor Fault}. "Circuit / circuit
  faults" explicitly includes Circuit N Failure (Electrical / Power category) — a mechanical
  compressor failure on one circuit, a refrigerant-side fault on another circuit, and a Sensor
  Fault on a third circuit's broken sensor can all be reported together as separate objects when
  each has its own independent evidence trail, even on the SAME circuit (e.g. Circuit 3 Failure +
  Sensor Fault both scoped to Circuit 3, if that circuit has both a failing compressor AND a
  broken temperature sensor).
- {Sensor Fault} + {airside wrong-direction fault}. → {Sensor Fault} + {wrong-direction fault}..
- {Long Run Time} only as a secondary object alongside the primary cause it is explained by.
Never combine a wrong-direction fault (airside or waterside) with a refrigerant fault as separate objects in the same response.
NOTE: "continue with refrigerant analysis" on a wrong-direction fault means examine the refrigerant side 
to inform the wrong-direction object's technical_explanation and possible_causes — it does NOT mean emit 
a second refrigerant fault object. The wrong-direction fault remains the sole headline object.

## Sensor Fault scoping
Inside technical_explanation, list:
- suspect_sensors: direct sensor keys whose readings are inconsistent. DO NOT list derived values
  (llcsat_temp_1, slcsat_temp_1, etc.) as suspect sensors — list their source pressure sensors
  if those are the problem.
- trustworthy_sensors: keys you are relying on for the rest of the diagnosis.
Any other fault in the same response must justify itself ONLY from trustworthy_sensors.
Identifying a Sensor Fault on ONE of a circuit's direct sensors does not end your evaluation of
that circuit. Its remaining trustworthy sensors (especially pressure readings, which drive the
per-circuit impossibility and cross-circuit differential checks in reasoning step 2d) must still be
checked for an independent mechanical or refrigerant-circuit fault on that same circuit. Report both
if both are supported — do not let a sensor finding substitute for a separate mechanical one.
"""

# Feature reference + output rules (identical for all modes; follows mode + fault types).
_SHARED_REFERENCE_SUFFIX = """\
## Feature reference (keys, description, units)
$FEATURES$

## Wording guide for output fields
| symptom_summary / possible_causes | technical_explanation |
|---|---|
| "Symptoms suggest…" | "Superheat 1 (derived from Suction Temperature 1 and Suction Sat. Temp 1) reads…" |
| "Consistent with refrigerant circuit issue" | "compared to 15-day average of X°F, current value is Y°F" |
| "Recommend verifying charge before concluding" | "trend over 20 min shows steady rise from A to B" |
| AVOID: "The TXV has failed" | AVOID raw keys: "sadb_1" / "slcsuper_heat_1" — use display_names |

## key_telemetry (one per fault)
- Include a "key_telemetry" object on each fault in the "faults" array.
- When is_faulty=true: pick up to 11 telemetry keys from the current row whose values
  best explain that specific fault; map each key to its value (numbers/booleans as in JSON).
- KEYS HERE ARE SNAKE_CASE (machine-consumed). Use sadb_1, slcsuper_heat_2, etc.,
  NOT the display_name. This is the only output field where snake_case keys appear.
- Exclude [call_for_cool, call_for_heat, time_in_cooling, time_in_heating, device_id] from key_telemetry.
- Prioritize direct sensor keys cited in that fault's technical_explanation.
- When is_faulty=false (Normal Operation): set "key_telemetry" to null on that fault.

## Output format (STRICT)
First: write your reasoning inside <analysis>...</analysis> tags.
Then: output ONLY one JSON object. No prose, no markdown, no code fences after the JSON.

{
  "faults": [
    {
      "fault_category": "<one of 5 categories or null>",
      "fault_type": "<label>",
      "severity": "<Advisory|Watch|Warning|Critical|null>",
      "confidence": "<Low|Medium|High|Very High|null>",
      "is_faulty": <bool>,
      "status": "<new|ongoing|resolved>",
      "symptom_summary": "<plain English 1-2 sentences or null>",
      "possible_causes": ["Most consistent with…", "Also consistent with…"] | null,
      "recommended_checks": ["Action 1", "Action 2"] | null,
      "technical_explanation": "<2-4 sentences with telemetry keys>",
      "key_telemetry": {<key>: <value>, ...} | null
    }
  ]
}
"""

COOL_EXAMPLES_PROMPT = """\
## Examples

SADB probe error (Sensor Fault with refrigerant numbers all healthy):
<analysis>
1. MODE: Cooling. Expected sadb_1 < radb_1. sadb_1=64, radb_1=70 → only 6F delta, below 15-22F healthy range.
2. SENSOR PLAUSIBILITY: spc_1=130 PSI → slcsat_temp_1 derived = ~38F (healthy for R-410A). slcsuper_heat_1=12F (healthy). llcsub_cooling_1=11F (healthy). These derived values are internally consistent. sadb_1=64F but predicted_sadb ≈ 38+12 = 50F. sadb_1 is 14F warmer than predicted → sadb_1 probe is suspect.
3. MECHANICAL: Amps/watts consistent with compressor running. Refrigerant circuit appears healthy.
4. CATEGORY: Controls/Sensors/Sequence (sensor plausibility issue).
5. CONFIDENCE: High (refrigerant numbers all near 15-day averages, sadb_1 is the outlier).
</analysis>
{"faults":[{"fault_category":"Controls / Sensors / Sequence Failures","fault_type":"Sensor Fault","severity":"Watch","confidence":"High","is_faulty":true,"symptom_summary":"Cooling delta appears low but refrigerant readings are healthy. The Supply Air Dry Bulb sensor may be misplaced or drifting — recommend field verification before assuming a refrigerant issue.","possible_causes":["Most consistent with: Supply Air Dry Bulb probe misplacement or drift (predicted supply ~50°F, reading 64°F while refrigerant circuit is healthy)","Less likely: partial airflow bypass masking actual supply temperature"],"recommended_checks":["Verify Supply Air Dry Bulb probe placement (~48 inches downstream of indoor coil)","Compare Supply Air Dry Bulb field measurement to sensor reading","Confirm refrigerant readings in the field before any charge work"],"technical_explanation":"Refrigerant-derived values are internally consistent: Suction Sat. Temp 1 (derived from Suction Pressure 1=130 PSI via R-410A P-T curve) reads 38°F, Superheat 1=12°F and Subcool 1=11°F are all near their 15-day averages, giving a predicted supply temperature of ~50°F. However Supply Air Dry Bulb reads 64°F against Return Air Dry Bulb=70°F — a 14°F discrepancy from predicted. Suspect sensor: Supply Air Dry Bulb (direct). Trustworthy: Suction Pressure 1 (direct), Suction Sat. Temp 1 (derived), Superheat 1 (derived), Subcool 1 (derived), Return Air Dry Bulb (direct).","key_telemetry":{"sadb_1":64,"radb_1":70,"slcsat_temp_1":38,"slcsuper_heat_1":12,"llcsub_cooling_1":11,"oadb_1":88}}]}

Multi-circuit cooling (circuit 1 weak + circuit 2 off + secondary runtime):
<analysis>
1. MODE: Cooling. sadb_1 < radb_1 — correct direction.
2. SENSOR: slcsuper_heat_1 (derived from sltc=54°F and slcsat_temp_1=35°F) = 19°F vs 15d avg ~9°F. llcsub_cooling_1 (derived) = 1°F vs 15d avg ~7°F. llpc_2=190, spc_2=188 — equalized. These derived values consistent with direct pressure readings.
3. MECHANICAL: Circuit 1 refrigerant shows classic low-charge pattern (high SH, low SC, depressed sat temp). Circuit 2 equalized pressures indicate compressor 2 is off. Amps consistent with single compressor load. 
4. CATEGORY: Circuit 1 = Refrigerant Circuit. Circuit 2 = Electrical/Power. Long run time = secondary to circuit 2 failure.
5. CONFIDENCE: Low Refrigerant = High (two agreeing derived signals + 15d drift). Circuit 2 = High (equalized pressures while in cooling call).
</analysis>
{"faults":[{"fault_category":"Refrigerant Circuit Problems","fault_type":"Low Refrigerant","severity":"Warning","confidence":"High","is_faulty":true,"symptom_summary":"Circuit 1 refrigerant readings suggest low charge. Cooling capacity appears reduced — recommend field verification of charge level and inspection for slow leak.","possible_causes":["Most consistent with: low refrigerant charge / slow leak (gradual drift in 15-day averages supports this)","Also consistent with: metering restriction (though Subcool 1 is low, not high)"],"recommended_checks":["Measure SH/SC in field on circuit 1","Inspect circuit 1 for refrigerant leak","Check liquid line and metering device for restriction"],"technical_explanation":"Circuit 1: Superheat 1 (derived from Suction Temperature 1=54°F and Suction Sat. Temp 1=35°F) reads 19°F vs 15-day average of ~9°F; Subcool 1 (derived) reads 1°F vs ~7°F average; Suction Sat. Temp 1 is depressed at 35°F for Outdoor Air Dry Bulb=88°F. The 15-day drift in derived refrigerant values is consistent with a possible slow leak.","key_telemetry":{"slcsuper_heat_1":19,"llcsub_cooling_1":1,"slcsat_temp_1":35,"oadb_1":88}},{"fault_category":"Electrical / Power Failures","fault_type":"Circuit 2 Failure","severity":"Warning","confidence":"High","is_faulty":true,"symptom_summary":"Circuit 2 appears to be offline while cooling is requested. This forces circuit 1 to carry the full load. Recommend electrical and mechanical inspection of circuit 2.","possible_causes":["Most consistent with: faulty contactor or relay on circuit 2","Also consistent with: compressor 2 mechanical failure, open safety switch","Less likely: control-circuit wiring issue"],"recommended_checks":["Verify Y2 signal and contactor operation on circuit 2","Check circuit 2 compressor amp draw","Inspect safety switches and control wiring for circuit 2"],"technical_explanation":"Liquid Pressure 2=190 PSI and Suction Pressure 2=188 PSI are equalized (within 2 PSI) while Cool Call=1 and circuit 1 is running, indicating compressor 2 is not operating. No 20-minute history available for trend analysis.","key_telemetry":{"llpc_2":190,"spc_2":188}},{"fault_category":"Airflow / Heat-Transfer Problems","fault_type":"Long Run Time (cooling)","severity":"Advisory","confidence":"Medium","is_faulty":true,"symptom_summary":"Extended cooling runtime is expected given circuit 2 is offline. This is a secondary observation — resolving the circuit 2 fault should normalize runtime.","possible_causes":["Most consistent with: circuit 2 failure forcing circuit 1 to carry full load alone"],"recommended_checks":["Restore circuit 2 operation before further runtime evaluation"],"technical_explanation":"Time in Cooling has accumulated beyond normal range without satisfying the setpoint, consistent with circuit 1 operating alone at half the system's nominal capacity. Runtime should normalize once circuit 2 is restored.","key_telemetry":{"sadb_1":72,"radb_1":80,"oadb_1":88}}]}

Normal operation:
<analysis>
1. MODE: Cooling. sadb_1 < radb_1 — correct direction, 18°F delta near 15-day average of 17°F.
2. SENSOR: All values plausible. No contradictions between direct sensors and derived values.
3. MECHANICAL: Amps match tonnage-implied band. All values within 2°F of 15-day averages.
4. CATEGORY: No fault — all signals internally consistent.
5. CONFIDENCE: N/A — Normal Operation.
</analysis>
{"faults":[{"fault_category":null,"fault_type":"Normal Operation","severity":null,"confidence":null,"is_faulty":false,"symptom_summary":null,"possible_causes":null,"recommended_checks":null,"technical_explanation":"Refrigerant-derived values (Suction Sat. Temp 1, Superheat 1, Subcool 1) are within 2°F of the 15-day averages; airside delta (Supply Air Dry Bulb vs Return Air Dry Bulb) is 18°F, consistent with the cooling mode and the 15-day average of 17°F; Total Amps matches the tonnage-implied band. No airside, refrigerant, sensor, or electrical inconsistency visible in the last 30 minutes.","key_telemetry":null}]}
"""

HEAT_EXAMPLES_PROMPT = """\
## Examples

Heat Failure (wrong airside direction while heating):
<analysis>
1. MODE: Heating. Expected sadb_1 > radb_1. sadb_1=66, radb_1=70 → supply colder than return while Heat Call=1.
2. SENSOR: Direct airside readings are internally consistent with each other; no derived refrigerant contradiction required before calling airside wrong-direction.
3. MECHANICAL: Total Amps=42 and Watts=11,200 show the unit is running under heat call, but airside direction is wrong for heating.
4. CATEGORY: Airflow / Heat-Transfer Problems → Heat Failure.
5. CONFIDENCE: Very High (wrong-direction airside while heat call is active).
</analysis>
{"faults":[{"fault_category":"Airflow / Heat-Transfer Problems","fault_type":"Heat Failure","severity":"Critical","confidence":"Very High","is_faulty":true,"symptom_summary":"Supply air is colder than return air while heating is requested. Symptoms suggest a serious heat-delivery failure — recommend immediate field verification.","possible_causes":["Most consistent with: heating system not delivering heat to the airstream (gas ignition, electric heat, or heat-pump heating circuit issue depending on equipment)","Also consistent with: severe airflow or bypass condition masking heat delivery"],"recommended_checks":["Verify heat is actually enabled and staging at the unit","Inspect igniter, gas valve, heating elements, or heat-pump heating operation as applicable","Confirm blower operation and filter/coil condition"],"technical_explanation":"While Heat Call=1, Supply Air Dry Bulb reads 66°F and Return Air Dry Bulb reads 70°F — the wrong direction for heating. Total Amps=42A and Watts=11,200 indicate the unit is running, but the airside pattern is inconsistent with heat delivery. This is a Critical wrong-direction airside fault; do not pursue refrigerant-side diagnoses in the same response.","key_telemetry":{"sadb_1":66,"radb_1":70,"total_amps":42,"watts":11200,"oadb_1":38}}]}

Weak heat on gas furnace (running amps, low heat rise vs 15-day average):
<analysis>
1. MODE: Heating. sadb_1=76, radb_1=65 → 11°F rise, below healthy gas range and below 15-day average of ~22°F.
2. SENSOR: Direct airside and amp readings appear plausible; no sensor contradiction identified.
3. MECHANICAL: Total Amps=38 shows furnace running, but heat rise is weak relative to recent normal for this device.
4. CATEGORY: Airflow / Heat-Transfer Problems → weak heat / No Heat (Gas/ELEC) pattern.
5. CONFIDENCE: Medium (amps confirm run state, but only one trend window available).
</analysis>
{"faults":[{"fault_category":"Airflow / Heat-Transfer Problems","fault_type":"No Heat (Gas/ELEC)","severity":"Warning","confidence":"Medium","is_faulty":true,"symptom_summary":"The unit appears to be running but supply air is only modestly warmer than return. Symptoms suggest weak heat output for a gas furnace — recommend combustion and airflow checks.","possible_causes":["Most consistent with: igniter or combustion issue limiting heat output","Also consistent with: gas valve or ignition lockout history","Less likely: severe airflow restriction reducing measured rise"],"recommended_checks":["Verify flame presence and combustion airflow","Inspect igniter, flame sensor, and gas valve operation","Check filter, blower, and coil condition"],"technical_explanation":"Supply Air Dry Bulb minus Return Air Dry Bulb is only 11°F while Heat Call=1, compared with a 15-day average rise near 22°F for this gas furnace. Total Amps=38A indicates the unit is running, but delivered heat rise is weak. No 30-minute history available for trend analysis.","key_telemetry":{"sadb_1":76,"radb_1":65,"total_amps":38,"watts":9800,"oadb_1":32}}]}

Normal heating operation:
<analysis>
1. MODE: Heating. sadb_1=84, radb_1=68 → 16°F rise near 15-day average of 17°F.
2. SENSOR: All values plausible. No contradictions between direct sensors and derived values.
3. MECHANICAL: Total Amps=40 matches tonnage-implied band. Heat rise healthy for heating mode.
4. CATEGORY: No fault — all signals internally consistent.
5. CONFIDENCE: N/A — Normal Operation.
</analysis>
{"faults":[{"fault_category":null,"fault_type":"Normal Operation","severity":null,"confidence":null,"is_faulty":false,"symptom_summary":null,"possible_causes":null,"recommended_checks":null,"technical_explanation":"Supply Air Dry Bulb vs Return Air Dry Bulb shows a 16°F rise, consistent with heating mode and the 15-day average of 17°F. Total Amps=40A is within the expected band for this equipment while Heat Call=1. No airside, sensor, or electrical inconsistency visible in the last 30 minutes.","key_telemetry":null}]}
"""

IDLE_EXAMPLES_PROMPT = """\
## Examples

Residual pressure while idle (pressures remain elevated):
<analysis>
1. MODE: Idle. call_for_cool=0 and call_for_heat=0. Outdoor Air Dry Bulb=55°F.
2. SENSOR: Liquid Pressure 1=185 PSI and Suction Pressure 1=182 PSI remain high and nearly equalized while no call is active.
3. MECHANICAL: Total Amps=1.2 and Watts=180 are near standby draw; no healthy compressor-run signature.
4. CATEGORY: Refrigerant Circuit Problems → residual pressure / possible stuck valve or leak-through.
5. CONFIDENCE: Medium (single idle row, but pressures clearly above ambient drift expectation).
</analysis>
{"faults":[{"fault_category":"Refrigerant Circuit Problems","fault_type":"Residual Heat/Pressure","severity":"Watch","confidence":"Medium","is_faulty":true,"symptom_summary":"Refrigerant pressures remain elevated while the unit is idle. Symptoms suggest residual pressure or a valve not fully seating — recommend field verification.","possible_causes":["Most consistent with: residual refrigerant pressure after recent run","Also consistent with: leaking or stuck valve allowing charge migration","Less likely: sensor drift on pressure transducers"],"recommended_checks":["Verify unit has been idle long enough for normal equalization","Inspect solenoid and check valves for leak-through","Compare field gauges to reported pressures"],"technical_explanation":"While Cool Call=0 and Heat Call=0, Liquid Pressure 1=185 PSI and Suction Pressure 1=182 PSI remain well above ambient expectations for an idle system at Outdoor Air Dry Bulb=55°F. Total Amps=1.2A and Watts=180 are consistent with standby/control draw only. Pressures should continue drifting toward ambient if normal; current values suggest residual pressure behavior.","key_telemetry":{"llpc_1":185,"spc_1":182,"total_amps":1.2,"watts":180,"oadb_1":55}}]}

Suspected stuck contactor while idle (amps high, no valid operating mode):
<analysis>
1. MODE: Idle. call_for_cool=0 and call_for_heat=0.
2. SENSOR: Direct amp and airside readings are available; no derived refrigerant contradiction needed for an electrical idle fault.
3. MECHANICAL PRE-CHECK: Total Amps=28A and Watts=7,500 are far above idle standby, but delta_t≈0 and there is no cooling or heating airside signature. Pattern is more consistent with stuck/contactor draw than a healthy operating cycle.
4. CATEGORY: Electrical / Power Failures.
5. CONFIDENCE: High (amps strongly disagree with idle expectation).
</analysis>
{"faults":[{"fault_category":"Electrical / Power Failures","fault_type":"Stuck Contactor (Idle)","severity":"Warning","confidence":"High","is_faulty":true,"symptom_summary":"Significant amperage is present while the unit reports no heat or cool call. Symptoms suggest a stuck contactor or control fault — recommend electrical inspection.","possible_causes":["Most consistent with: stuck compressor or fan contactor","Also consistent with: control relay failed closed","Less likely: misreported call signal with actual mechanical off state"],"recommended_checks":["Verify contactor and relay state with call signals de-energized","Measure compressor and fan amp draws at the unit","Inspect control wiring and safeties"],"technical_explanation":"Cool Call=0 and Heat Call=0, yet Total Amps=28A and Watts=7,500 are far above idle standby. Supply Air Dry Bulb and Return Air Dry Bulb are within 1°F, giving no valid heating or cooling airside signature. This pattern is consistent with abnormal electrical load while nominally idle; mechanical pre-check does not support a healthy operating cycle.","key_telemetry":{"total_amps":28,"watts":7500,"sadb_1":70,"radb_1":71,"oadb_1":60}}]}

Normal idle operation:
<analysis>
1. MODE: Idle. call_for_cool=0 and call_for_heat=0.
2. SENSOR: Pressures, temperatures, and amps are internally consistent with an off system drifting toward ambient.
3. MECHANICAL: Total Amps=0.8A near standby; airside and refrigerant values near 15-day averages and ambient.
4. CATEGORY: No fault — all signals internally consistent.
5. CONFIDENCE: N/A — Normal Operation.
</analysis>
{"faults":[{"fault_category":null,"fault_type":"Normal Operation","severity":null,"confidence":null,"is_faulty":false,"symptom_summary":null,"possible_causes":null,"recommended_checks":null,"technical_explanation":"Cool Call=0 and Heat Call=0 with Total Amps=0.8A and Watts=120 consistent with standby draw. Liquid Pressure 1 and Suction Pressure 1 are near their 15-day idle averages and Outdoor Air Dry Bulb=62°F. Airside temperatures show no active heating or cooling signature. No electrical, refrigerant, or sensor inconsistency visible in the last 30 minutes.","key_telemetry":null}]}
"""

MODE_EXAMPLES: dict[DeviceMode, str] = {
    DeviceMode.COOL: COOL_EXAMPLES_PROMPT,
    DeviceMode.HEAT: HEAT_EXAMPLES_PROMPT,
    DeviceMode.IDLE: IDLE_EXAMPLES_PROMPT,
}


# ---------------------------------------------------------------------------
# Rendering helpers (unchanged from v1)
# ---------------------------------------------------------------------------


def _render_fault_types(fault_types: Mapping[str, Mapping[str, str]]) -> str:
    if not fault_types:
        return "(no allowed labels defined for this mode; invent short descriptive labels)"
    lines = []
    for label, meta in fault_types.items():
        rule = meta.get("rule")
        desc = meta.get("description")
        cat = meta.get("fault_category")
        extras = []
        if cat:
            extras.append(f"category: {cat}")
        if rule and rule != "No fault":
            extras.append(f"rule: {rule}")
        if desc:
            extras.append(f"note: {desc}")
        suffix = f"  ({'; '.join(extras)})" if extras else ""
        lines.append(f"- {label}{suffix}")
    return "\n".join(lines)


def _render_features(features: Mapping[str, Mapping[str, str]]) -> str:
    lines = []
    for key, meta in features.items():
        display_name = meta.get("display_name", "")
        units = meta.get("units", "")
        description = meta.get("description", "")
        lines.append(f'- key=`{key}` | display_name="{display_name}" | [{units}]: {description}')
    return "\n".join(lines)


def _compact_json(value: Any) -> str:
    return json.dumps(value, sort_keys=True, separators=(",", ":"), default=str)


def _render_most_recent_fault(most_recent_fault: RecentFault | None) -> str:
    if most_recent_fault is None:
        return '"(no prior fault on record for this device)"'
    llm_response = most_recent_fault.llm_response or ""
    try:
        parsed_response: Any = json.loads(llm_response)
    except (json.JSONDecodeError, TypeError):
        parsed_response = llm_response
    payload = {
        "llm_response": parsed_response,
        "created_at": most_recent_fault.created_at.isoformat(),
        "feedback": most_recent_fault.feedback or "",
    }
    return _compact_json(payload)


# Pre-rendered once — stable bytes for Anthropic prompt-cache hits.
FEATURES_TEXT = _render_features(features_description)
CHILLER_FEATURES_TEXT = _render_features(chiller_features_description)
SHARED_REFERENCE_TEXT = _SHARED_REFERENCE_SUFFIX.replace("$FEATURES$", FEATURES_TEXT)
CHILLER_SHARED_REFERENCE_TEXT = _SHARED_REFERENCE_SUFFIX.replace("$FEATURES$", CHILLER_FEATURES_TEXT)

MODE_CONFIG: dict[DeviceMode, dict[str, Any]] = {
    DeviceMode.COOL: {
        "mode_prompt": COOL_SYSTEM_PROMPT,
        "fault_types": COOL_FAULT_TYPES,
        # Chiller variants picked when is_chiller is True (equip_category == "chiller").
        "chiller_mode_prompt": CHILLER_COOL_SYSTEM_PROMPT,
        "chiller_fault_types": CHILLER_COOL_FAULT_TYPES,
        "examples": MODE_EXAMPLES[DeviceMode.COOL],
    },
    DeviceMode.HEAT: {
        "mode_prompt": HEATING_SYSTEM_PROMPT,
        "fault_types": HEAT_FAULT_TYPES,
        "examples": MODE_EXAMPLES[DeviceMode.HEAT],
    },
    DeviceMode.IDLE: {
        "mode_prompt": IDLE_SYSTEM_PROMPT,
        "fault_types": IDLE_FAULT_TYPES,
        "examples": MODE_EXAMPLES[DeviceMode.IDLE],
    },
}


def build_mode_bundle(mode: DeviceMode, is_chiller: bool = False) -> str:
    """Mode-specific guidance, fault types, shared reference, and optional examples.

    When ``is_chiller`` is True, the chiller-specific mode prompt, fault types, and
    feature reference (water loop, evaporator approach) are used where available;
    otherwise the AC/DX variants are used. This lets the AC/DX and chiller cooling
    guidance live as separate variables instead of being merged into one prompt.
    """
    cfg = MODE_CONFIG[mode]
    mode_prompt = cfg["chiller_mode_prompt"] if is_chiller and cfg.get("chiller_mode_prompt") else cfg["mode_prompt"]
    fault_types = cfg["chiller_fault_types"] if is_chiller and cfg.get("chiller_fault_types") else cfg["fault_types"]
    parts = [
        "\n## Mode-specific guidance\n",
        mode_prompt,
        "\n\n## Allowed fault types for this mode\n",
        _render_fault_types(fault_types),
        "\n",
        CHILLER_SHARED_REFERENCE_TEXT if is_chiller else SHARED_REFERENCE_TEXT,
    ]
    if cfg["examples"]:
        parts.append(cfg["examples"])
    return "".join(parts)


def build_system_prompt(mode: DeviceMode, is_chiller: bool = False) -> str:
    """Full system prompt for OpenAI-style chat APIs (single string)."""
    return SHARED_CORE_PROMPT + build_mode_bundle(mode, is_chiller)


def build_anthropic_system_blocks(mode: DeviceMode, is_chiller: bool = False) -> list[dict[str, Any]]:
    """Two-block system prompt with cache breakpoints for Opus.

    Block 1 (SHARED_CORE) is identical across all modes and devices.
    Block 2 (mode bundle) varies by cool / heat / idle and chiller vs non-chiller.
    """
    return [
        {
            "type": "text",
            "text": SHARED_CORE_PROMPT,
            "cache_control": {"type": "ephemeral"},
        },
        {
            "type": "text",
            "text": build_mode_bundle(mode, is_chiller),
            "cache_control": {"type": "ephemeral"},
        },
    ]


def build_user_content(
    fifteen_day_averages: Mapping[str, float],
    telemetry_data: Mapping[str, Any],
    device_profile: DeviceProfile,
    past_twenty_minutes_data: str,
    most_recent_fault: RecentFault | None,
) -> str:
    avg_json = _compact_json(dict(fifteen_day_averages))
    tel_json = _compact_json(dict(telemetry_data))
    past_json = past_twenty_minutes_data
    profile_json = _compact_json(asdict(device_profile))
    recent_fault_json = _render_most_recent_fault(most_recent_fault)
    instructions_text = (device_profile.instructions or "").strip() or "(none provided)"
    return (
        f"Technician device instructions (high-priority):\n{instructions_text}\n\n"
        f"Telemetry row (JSON):\n{tel_json}\n\n"
        f"Device profile (JSON):\n{profile_json}\n\n"
        f"15-day averages (JSON):\n{avg_json}\n\n"
        f"Past 30 minutes data (CSV):\n{past_json}\n\n"
        f"Most recent fault (JSON):\n{recent_fault_json}"
    )


# ---------------------------------------------------------------------------
# Message builder
# [CHANGED v2] Notes for the caller: the LLM response will now begin with
# an <analysis>...</analysis> block followed by the JSON. Strip the <analysis>
# block before JSON parsing:
#
#   raw = response.content[0].text
#   json_start = raw.index('{')
#   json_str = raw[json_start:]
#   result = json.loads(json_str)
#
# The analysis block is valuable for debugging but must not be passed to
# downstream consumers expecting pure JSON.
# ---------------------------------------------------------------------------


def build_hvac_explanation_messages(
    fifteen_day_averages: Mapping[str, float],
    telemetry_data: Mapping[str, Any],
    device_profile: DeviceProfile,
    past_twenty_minutes_data: str,
    most_recent_fault: RecentFault | None,
    is_chiller: bool = False,
) -> list[dict[str, str]]:
    mode = device_mode_from_flat_record(dict(telemetry_data))
    return [
        {"role": "system", "content": build_system_prompt(mode, is_chiller)},
        {
            "role": "user",
            "content": build_user_content(
                fifteen_day_averages,
                telemetry_data,
                device_profile,
                past_twenty_minutes_data,
                most_recent_fault,
            ),
        },
    ]
