from __future__ import annotations

import os
from typing import Any, Mapping, Sequence

from google import genai
from google.genai import types

from src.llm_model import prompt as hvac_prompt
from src.llm_model.llm_response_parser import LLMResponseParser
from src.llm_model.types import LLMDiagnosisResult
from src.utils.types import DeviceProfile, RecentFault


class GeminiService:
    """Gemini 3.1 Pro on the Google Gen AI API."""

    MODEL = "gemini-3.1-pro-preview"
    API_KEY = os.environ.get("GEMINI_API_KEY")
    THINKING_LEVEL = "HIGH"
    INCLUDE_THOUGHTS = False

    def __init__(self) -> None:
        self._client = genai.Client(api_key=self.API_KEY)
        self._parser = LLMResponseParser()

    @staticmethod
    def _split_messages(openai_style: list[dict[str, str]]) -> tuple[str | None, str]:
        """Collapse OpenAI-style `[{system}, {user}]` into Gemini's `(system_instruction, contents)`."""
        system: str | None = None
        user_parts: list[str] = []
        for msg in openai_style:
            role = msg.get("role")
            content = msg.get("content", "")
            if role == "system":
                system = content
            elif role in ("user", "assistant"):
                user_parts.append(content)
        return system, "\n\n".join(user_parts)

    @staticmethod
    def _text_from_response(response: Any) -> str:
        text = getattr(response, "text", None)
        if text:
            return text
        parts: list[str] = []
        for cand in getattr(response, "candidates", []) or []:
            content = getattr(cand, "content", None)
            for part in getattr(content, "parts", []) or []:
                if getattr(part, "thought", False):
                    continue
                t = getattr(part, "text", None)
                if t:
                    parts.append(t)
        return "".join(parts)

    def get_explanation(
        self,
        fifteen_day_averages: Mapping[str, float],
        telemetry_data: Mapping[str, Any],
        device_details: DeviceProfile,
        past_twenty_minutes_data: str,
        most_recent_fault: RecentFault | None,
    ) -> LLMDiagnosisResult:
        openai_messages = hvac_prompt.build_hvac_explanation_messages(
            fifteen_day_averages,
            telemetry_data,
            device_details,
            past_twenty_minutes_data,
            most_recent_fault,
        )
        system_instruction, user_content = self._split_messages(openai_messages)
        config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            temperature=0.0,
            thinking_config=types.ThinkingConfig(
                thinking_level=self.THINKING_LEVEL,
                include_thoughts=self.INCLUDE_THOUGHTS,
            ),
        )
        response = self._client.models.generate_content(
            model=self.MODEL,
            contents=user_content,
            config=config,
        )
        raw = self._text_from_response(response)
        return self._parser.parse(raw)
