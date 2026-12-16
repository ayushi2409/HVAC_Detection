"""Unit tests for HVAC prompt assembly."""

import pytest

from src.common_types import DeviceMode
from src.llm_model import prompt as hvac_prompt
from src.utils.telemetry_mode import device_mode_from_flat_record

_ALL_MODES = (DeviceMode.COOL, DeviceMode.HEAT, DeviceMode.IDLE)

_MODE_PROMPTS = {
    DeviceMode.COOL: hvac_prompt.COOL_SYSTEM_PROMPT,
    DeviceMode.HEAT: hvac_prompt.HEATING_SYSTEM_PROMPT,
    DeviceMode.IDLE: hvac_prompt.IDLE_SYSTEM_PROMPT,
}

_MODE_EXAMPLE_MARKERS = {
    DeviceMode.COOL: "SADB probe error",
    DeviceMode.HEAT: "Heat Failure (wrong airside direction while heating)",
    DeviceMode.IDLE: "Residual pressure while idle",
}


@pytest.mark.parametrize("mode", _ALL_MODES)
def test_each_mode_includes_its_own_examples(mode: DeviceMode) -> None:
    prompt = hvac_prompt.build_system_prompt(mode)
    assert "## Examples" in prompt
    assert _MODE_EXAMPLE_MARKERS[mode] in prompt
    assert hvac_prompt.MODE_EXAMPLES[mode] in prompt


@pytest.mark.parametrize("mode", _ALL_MODES)
def test_each_mode_excludes_other_mode_prompts(mode: DeviceMode) -> None:
    prompt = hvac_prompt.build_system_prompt(mode)
    for other_mode, other_prompt in _MODE_PROMPTS.items():
        if other_mode == mode:
            assert other_prompt in prompt
        else:
            assert other_prompt not in prompt


@pytest.mark.parametrize("mode", _ALL_MODES)
def test_each_mode_excludes_other_mode_examples(mode: DeviceMode) -> None:
    prompt = hvac_prompt.build_system_prompt(mode)
    for other_mode, marker in _MODE_EXAMPLE_MARKERS.items():
        if other_mode != mode:
            assert marker not in prompt


def test_device_mode_from_flat_record() -> None:
    assert device_mode_from_flat_record({"call_for_cool": True, "call_for_heat": False}) == DeviceMode.COOL
    assert device_mode_from_flat_record({"call_for_cool": False, "call_for_heat": True}) == DeviceMode.HEAT
    assert device_mode_from_flat_record({"call_for_cool": False, "call_for_heat": False}) == DeviceMode.IDLE


def test_user_content_includes_device_instructions() -> None:
    from dataclasses import fields

    from src.utils.types import DeviceProfile

    profile_kwargs = {
        f.name: (
            {}
            if f.name in ("location", "alert_thresholds", "refrigerant_pressure_coefficients")
            else (
                0.0
                if f.name in ("tonnage", "btu_h")
                else (
                    0
                    if f.name in ("target_subcooling", "number_of_circuits")
                    else (False if f.name == "dehumidification_present" else "")
                )
            )
        )
        for f in fields(DeviceProfile)
    }
    profile_kwargs["instructions"] = "This is a DOAS unit"
    profile = DeviceProfile(**profile_kwargs)

    user_content = hvac_prompt.build_user_content({}, {"call_for_cool": 1}, profile, [], None)
    assert user_content.startswith("Technician device instructions (high-priority):\nThis is a DOAS unit")
    assert "DEVICE INSTRUCTIONS" in hvac_prompt.SHARED_CORE_PROMPT


@pytest.mark.parametrize("mode", _ALL_MODES)
def test_anthropic_system_blocks_have_two_cached_sections(mode: DeviceMode) -> None:
    blocks = hvac_prompt.build_anthropic_system_blocks(mode)
    assert len(blocks) == 2
    assert blocks[0]["text"] == hvac_prompt.SHARED_CORE_PROMPT
    assert blocks[0]["cache_control"] == {"type": "ephemeral"}
    assert blocks[1]["text"] == hvac_prompt.build_mode_bundle(mode)
    assert blocks[1]["cache_control"] == {"type": "ephemeral"}
