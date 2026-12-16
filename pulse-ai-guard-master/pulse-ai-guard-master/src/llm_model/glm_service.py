from __future__ import annotations

import os
import time
from typing import Any, Mapping, Sequence, cast

from openai import OpenAI
from openai.types.chat import ChatCompletionMessageParam

from src.llm_model import prompt as hvac_prompt
from src.llm_model.llm_response_parser import LLMResponseParser
from src.llm_model.types import LLMCallMetadata, LLMDiagnosisResult
from src.utils.telemetry_mode import device_mode_from_flat_record
from src.utils.types import DeviceProfile, RecentFault


class GlmService:
    """GLM-5.2 on Z.ai OpenAI-compatible chat completions API."""

    BASE_URL = "https://api.z.ai/api/paas/v4/"
    MODEL = "glm-5.2"
    API_KEY = os.environ.get("GLM_API_KEY")

    def __init__(self) -> None:
        self._client = OpenAI(base_url=self.BASE_URL, api_key=self.API_KEY)
        self._parser = LLMResponseParser()
        # Metadata from the most recent get_explanation call (for DB logging).
        self.last_call_metadata: LLMCallMetadata = LLMCallMetadata()

    @staticmethod
    def _prompt_by_role(messages: Sequence[Mapping[str, Any]], role: str) -> str:
        parts = [str(m.get("content", "")) for m in messages if m.get("role") == role]
        return "\n".join(parts)

    def get_explanation(
        self,
        fifteen_day_averages: Mapping[str, float],
        telemetry_data: Mapping[str, Any],
        device_details: DeviceProfile,
        past_twenty_minutes_data: str,
        most_recent_fault: RecentFault | None,
    ) -> LLMDiagnosisResult:
        is_chiller = bool(device_details.equip_category) and device_details.equip_category.strip().lower() == "chiller"
        messages = hvac_prompt.build_hvac_explanation_messages(
            fifteen_day_averages,
            telemetry_data,
            device_details,
            past_twenty_minutes_data,
            most_recent_fault,
            is_chiller,
        )
        started_at = time.monotonic()
        response = self._client.chat.completions.create(
            model=self.MODEL,
            messages=cast(list[ChatCompletionMessageParam], messages),
            temperature=0.1,
            extra_body={"thinking": {"type": "disabled"}},
        )
        latency_ms = int((time.monotonic() - started_at) * 1000)
        raw = response.choices[0].message.content or ""
        mode = device_mode_from_flat_record(dict(telemetry_data))
        self.last_call_metadata = LLMCallMetadata.from_openai(
            mode=str(mode),
            system_prompt=self._prompt_by_role(messages, "system"),
            user_prompt=self._prompt_by_role(messages, "user"),
            raw_response=raw,
            response=response,
            latency_ms=latency_ms,
        )
        return self._parser.parse(raw)
