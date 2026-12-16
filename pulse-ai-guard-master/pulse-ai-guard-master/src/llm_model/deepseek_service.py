from __future__ import annotations

import os
from typing import Any, Mapping, cast

from openai import OpenAI
from openai.types.chat import ChatCompletionMessageParam

from src.llm_model import prompt as hvac_prompt
from src.llm_model.llm_response_parser import LLMResponseParser
from src.llm_model.types import LLMDiagnosisResult
from src.utils.types import DeviceProfile, RecentFault


class DeepSeekService:
    """DeepSeek-R1 on Azure AI Foundry using the OpenAI-compatible `/openai/v1/` endpoint."""

    BASE_URL = "https://foundry-ai-fdd-exploration.services.ai.azure.com/models"
    DEPLOYMENT_NAME = "deepseek-v4-pro"
    API_KEY = os.environ.get("DEEPSEEK_API_KEY")

    def __init__(self) -> None:
        api_key = self.API_KEY or ""
        self._client = OpenAI(
            base_url=self.BASE_URL,
            api_key=api_key,
            default_headers={"api-key": api_key},
        )
        self._parser = LLMResponseParser()

    def get_explanation(
        self,
        fifteen_day_averages: Mapping[str, float],
        telemetry_data: Mapping[str, Any],
        device_details: DeviceProfile,
        past_twenty_minutes_data: str,
        most_recent_fault: RecentFault | None,
    ) -> LLMDiagnosisResult:
        messages = hvac_prompt.build_hvac_explanation_messages(
            fifteen_day_averages,
            telemetry_data,
            device_details,
            past_twenty_minutes_data,
            most_recent_fault,
        )
        response = self._client.chat.completions.create(
            model=self.DEPLOYMENT_NAME,
            messages=cast(list[ChatCompletionMessageParam], messages),
            temperature=0,
        )
        choice = response.choices[0]
        raw = choice.message.content or ""
        return self._parser.parse(raw)

