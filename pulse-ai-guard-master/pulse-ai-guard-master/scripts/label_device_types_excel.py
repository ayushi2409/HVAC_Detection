"""
One-time script: read Device List.xlsx (repo root), add/update column "device type"
on every sheet that has a Pulse column (DB profiles + Azure OpenAI), save back to
the same file. Sheets without Pulse are left unchanged.

Requires: AZURE_API_KEY, DB_*_INFLUX (see config/settings.py), openpyxl.
Run: python scripts/label_device_types_excel.py
"""

from __future__ import annotations

import json
import logging
import os
import sys
from dataclasses import asdict
from pathlib import Path

from dotenv import load_dotenv

_PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(_PROJECT_ROOT))

load_dotenv(_PROJECT_ROOT / ".env")

import pandas as pd  # noqa: E402
from openai import AzureOpenAI  # noqa: E402

from src.utils.db import get_device_profile  # noqa: E402
from src.utils.types import DeviceProfile  # noqa: E402

logger = logging.getLogger(__name__)

# Fixed workbook (same file is read and written).
EXCEL_PATH = _PROJECT_ROOT / "Device List.xlsx"

# Keep in sync with src/open_ai.py LLMRequest
_AZURE_ENDPOINT = "https://foundry-ai-fdd-exploration.cognitiveservices.azure.com"
_API_VERSION = "2025-04-01-preview"
_DEPLOYMENT_NAME = "gpt-51"

_ALLOWED = ("intellapack", "basic", "others")

_DEVICE_TYPE_SCHEMA: dict = {
    "type": "object",
    "properties": {
        "device_type": {
            "type": "string",
            "enum": list(_ALLOWED),
            "description": (
                "intellapack: IntelliPack / similar advanced packaged rooftop line; "
                "basic: standard baseline rooftop or unitary without that tier; "
                "others: heat pumps, splits, atypical equipment, or insufficient signal."
            ),
        },
    },
    "required": ["device_type"],
    "additionalProperties": False,
}

_SYSTEM_PROMPT = """You classify HVAC equipment for analytics bucketing.

You receive a JSON object "device_profile" from a facility database (may be partial).
Choose exactly one label:

- intellapack — IntelliPack-class or clearly equivalent packaged rooftop / advanced
  packaged unit (infer from manufacturer, model_no, equip_category, unit_tag when helpful).
- basic — conventional packaged rooftop or standard unitary profile that is clearly not IntelliPack-tier.
- others — anything else: splits, heat pumps where the rooftop bucket does not fit,
  missing or contradictory fields, or you are not confident between intellapack and basic.

Return only JSON matching the schema. No markdown, no commentary outside JSON."""


def _find_pulse_column(columns: list[str]) -> str | None:
    for c in columns:
        if str(c).strip().lower() == "pulse_id":
            return c
    for c in columns:
        if "pulse_id" in str(c).strip().lower():
            return c
    return None


def _process_dataframe(
    df: pd.DataFrame,
    client: AzureOpenAI,
    cache: dict[str, str],
    sheet_label: str,
) -> pd.DataFrame:
    pulse_col = _find_pulse_column(list(df.columns))
    if pulse_col is None:
        logger.info("Sheet %r: no pulse_id column, skipping", sheet_label)
        return df

    out_values: list[str] = []
    for idx, raw_id in enumerate(df[pulse_col].tolist()):
        if raw_id is None or (isinstance(raw_id, float) and pd.isna(raw_id)):
            out_values.append("")
            continue
        device_id = str(raw_id).strip()
        if not device_id:
            out_values.append("")
            continue

        if device_id in cache:
            out_values.append(cache[device_id])
            continue

        logger.info("Sheet %s row %s device_id=%s", sheet_label, idx + 1, device_id)
        profile = get_device_profile(device_id)
        label = classify_device_profile(client, device_id, profile)
        cache[device_id] = label
        out_values.append(label)

    out = df.copy()
    out["device type"] = out_values
    logger.info("Sheet %r: wrote device type (%s rows)", sheet_label, len(out))
    return out


def _normalize_label(raw: str) -> str:
    s = (raw or "").strip().lower()
    if s in _ALLOWED:
        return s
    if "intell" in s and "pack" in s:
        return "intellapack"
    if s in ("intelli pack", "intellipack"):
        return "intellapack"
    return "others"


def _profile_payload(profile: DeviceProfile | None) -> dict:
    if profile is None:
        return {"note": "No row in influx_raw.device_details for this device_id"}
    d = asdict(profile)
    return {"device_profile": d}


def classify_device_profile(
    client: AzureOpenAI,
    device_id: str,
    profile: DeviceProfile | None,
) -> str:
    if profile is None:
        return "others"

    user_content = json.dumps(_profile_payload(profile), indent=2, default=str)
    messages = [
        {"role": "system", "content": _SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                f"device_id: {device_id}\n\n"
                f"Classify this equipment. Input JSON:\n{user_content}"
            ),
        },
    ]
    response = client.chat.completions.create(
        model=_DEPLOYMENT_NAME,
        messages=messages,
        response_format={
            "type": "json_schema",
            "json_schema": {
                "name": "device_type_label",
                "strict": True,
                "schema": _DEVICE_TYPE_SCHEMA,
            },
        },
    )
    choice = response.choices[0]
    payload = json.loads(choice.message.content or "{}")
    return _normalize_label(str(payload.get("device_type", "others")))


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

    xlsx_path = EXCEL_PATH.resolve()
    if not xlsx_path.is_file():
        raise SystemExit(f"Workbook not found: {xlsx_path}")

    api_key = os.environ.get("AZURE_API_KEY")
    if not api_key:
        raise SystemExit("AZURE_API_KEY is not set in the environment or .env")

    xl = pd.ExcelFile(xlsx_path, engine="openpyxl")
    sheet_names = xl.sheet_names

    all_frames = {name: pd.read_excel(xl, sheet_name=name) for name in sheet_names}

    client = AzureOpenAI(
        azure_endpoint=_AZURE_ENDPOINT,
        api_key=api_key,
        api_version=_API_VERSION,
        azure_deployment=_DEPLOYMENT_NAME,
    )

    # Shared across sheets so the same device_id is only classified once.
    cache: dict[str, str] = {}

    for name in sheet_names:
        all_frames[name] = _process_dataframe(
            all_frames[name], client, cache, sheet_label=name
        )

    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        for name, sdf in all_frames.items():
            sdf.to_excel(writer, sheet_name=name, index=False)

    logger.info("Updated %s sheet(s), wrote %s", len(sheet_names), xlsx_path)


if __name__ == "__main__":
    main()
