from __future__ import annotations

import logging
import os
import time
from typing import Any, Mapping

from anthropic import Anthropic

from src.llm_model import prompt as hvac_prompt
from src.utils.telemetry_mode import device_mode_from_flat_record
from src.llm_model.llm_response_parser import LLMResponseParser
from src.llm_model.types import LLMCallMetadata, LLMDiagnosisResult
from src.utils.types import DeviceProfile, RecentFault

logger = logging.getLogger(__name__)


class OpusService:
    """Claude Opus on Anthropic Messages API."""

    MODEL = "claude-opus-4-7"
    API_KEY = os.environ.get("OPUS_API_KEY")

    def __init__(self) -> None:
        self._client = Anthropic(api_key=self.API_KEY)
        self._parser = LLMResponseParser()
        # Metadata from the most recent get_explanation call (for DB logging).
        self.last_call_metadata: LLMCallMetadata = LLMCallMetadata()

    @staticmethod
    def _text_from_response(message: Any) -> str:
        parts: list[str] = []
        for block in message.content:
            if getattr(block, "type", None) == "text":
                parts.append(block.text)
        return "".join(parts)

    @staticmethod
    def _log_cache_usage(metadata: LLMCallMetadata) -> None:
        logger.info(
            "Opus cache usage: read=%s write=%s input=%s output=%s",
            metadata.cache_read_input_tokens,
            metadata.cache_creation_input_tokens,
            metadata.input_tokens,
            metadata.output_tokens,
        )

    def get_explanation(
        self,
        fifteen_day_averages: Mapping[str, float],
        telemetry_data: Mapping[str, Any],
        device_details: DeviceProfile,
        past_twenty_minutes_data: str,
        most_recent_fault: RecentFault | None,
    ) -> LLMDiagnosisResult:
        mode = device_mode_from_flat_record(dict(telemetry_data))
        is_chiller = bool(device_details.equip_category) and device_details.equip_category.strip().lower() == "chiller"
        system_blocks = hvac_prompt.build_anthropic_system_blocks(mode, is_chiller)
        user_content = hvac_prompt.build_user_content(
            fifteen_day_averages,
            telemetry_data,
            device_details,
            past_twenty_minutes_data,
            most_recent_fault,
        )
        started_at = time.monotonic()
        response = self._client.messages.create(
            model=self.MODEL,
            max_tokens=8192,
            system=system_blocks,
            messages=[{"role": "user", "content": user_content}],
        )
        latency_ms = int((time.monotonic() - started_at) * 1000)
        raw = self._text_from_response(response)
        system_prompt = "".join(block.get("text", "") for block in system_blocks)
        self.last_call_metadata = LLMCallMetadata.from_anthropic(
            mode=str(mode),
            system_prompt=system_prompt,
            user_prompt=user_content,
            raw_response=raw,
            response=response,
            latency_ms=latency_ms,
        )
        self._log_cache_usage(self.last_call_metadata)
        return self._parser.parse(raw)
