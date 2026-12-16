"""Formatting and parsing helpers for LLM fault explanations and device profiles."""

import json
from src.llm_model.types import LLMDiagnosisResult, LLMExplanation
from src.utils.types import DeviceProfile, RecentFault


def _format_fault_block(idx: int, fault: LLMExplanation) -> str:
    lines = [f"[{idx}] Fault type: {fault.fault_type}", f"    Is faulty: {fault.is_faulty}"]
    if fault.fault_category:
        lines.append(f"    Category: {fault.fault_category}")
    if fault.severity:
        lines.append(f"    Severity: {fault.severity}")
    if fault.confidence:
        lines.append(f"    Confidence: {fault.confidence}")
    if fault.symptom_summary:
        lines.append(f"    Symptom: {fault.symptom_summary}")
    if fault.possible_causes:
        lines.append("    Possible causes:")
        lines.extend(f"      - {cause}" for cause in fault.possible_causes)
    if fault.recommended_checks:
        lines.append("    Recommended checks:")
        lines.extend(f"      - {check}" for check in fault.recommended_checks)
    lines.append(f"    Technical explanation: {fault.technical_explanation}")
    if fault.key_telemetry:
        lines.append(f"    Key telemetry: {json.dumps(fault.key_telemetry, sort_keys=True)}")
    return "\n".join(lines)


def format_llm_faults(diagnosis: LLMDiagnosisResult) -> str:
    """Render LLM fault objects and key telemetry as a single human-readable cell value."""
    faults = diagnosis.faults
    if not faults:
        return "Fault type: (none returned)\nIs faulty: False\n\nExplanation: LLM returned no fault objects."

    blocks = [_format_fault_block(idx, fault) for idx, fault in enumerate(faults, start=1)]
    return "\n\n".join(blocks)


def get_active_fault_types(faults: list[LLMExplanation]) -> set[str]:
    return {f.fault_type.strip() for f in faults if f.is_faulty and f.fault_type.strip()}


def get_active_fault_types_from_stored_response(llm_response: str) -> set[str]:
    if not llm_response or not llm_response.strip():
        return set()
    try:
        parsed = json.loads(llm_response)
    except json.JSONDecodeError:
        return set()
    if isinstance(parsed, dict):
        faults_raw = parsed.get("faults", [])
    elif isinstance(parsed, list):
        faults_raw = parsed
    else:
        return set()
    types: set[str] = set()
    for item in faults_raw:
        if not isinstance(item, dict) or not item.get("is_faulty"):
            continue
        fault_type = item.get("fault_type", "")
        if fault_type:
            types.add(str(fault_type).strip())
    return types


def repeats_previous_fault_types(
    new_faults: list[LLMExplanation],
    most_recent_fault: RecentFault | None,
) -> bool:
    """True when every faulty type in new_faults matches the prior fault's faulty types."""
    new_types = get_active_fault_types(new_faults)
    if not new_types:
        return False
    if most_recent_fault is None:
        return False
    previous_types = get_active_fault_types_from_stored_response(most_recent_fault.llm_response)
    if not previous_types:
        return False
    return new_types == previous_types


def format_device_profile_for_display(device_details: DeviceProfile) -> str:
    readable_profile = f"Unit Tag: {device_details.unit_tag} \n Equip Category: {device_details.equip_category} \n "
    readable_profile += f"Manufacturer: {device_details.manufacturer} \n Model No: {device_details.model_no} \n Tonnage: {device_details.tonnage} \n "
    readable_profile += f"Btu/h: {device_details.btu_h} \n Blower Type: {device_details.blower_type} \n Blower Voltage: {device_details.blower_voltage} \n "
    readable_profile += f"Condenser Voltage: {device_details.condenser_voltage} \n "
    readable_profile += f"Heating Type: {device_details.heating_type} \n Amp Range: {device_details.amp_range} \n Refrigerant Name: {device_details.refrigerant_name}"
    readable_profile += f"\n Building Name: {device_details.building_name}"
    readable_profile += f"\n Metering Device Type: {device_details.metering_device_type}"
    readable_profile += f"\n Target Subcooling: {device_details.target_subcooling}"
    readable_profile += f"\n Capacity Control: {device_details.capacity_control}"
    readable_profile += f"\n Dehumidification Present: {device_details.dehumidification_present}"
    readable_profile += f"\n Number of Circuits: {device_details.number_of_circuits}"
    readable_profile += f"\n Location: {device_details.location}"
    readable_profile += f"\n Instructions: {device_details.instructions}"
    return readable_profile
