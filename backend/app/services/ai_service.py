import json
from typing import Any

import httpx

from app.core.config import settings


class AIService:
    async def structured_json(self, prompt: str, schema_name: str) -> dict[str, Any]:
        if not settings.gemini_api_key:
            raise RuntimeError("Missing GEMINI_API_KEY.")

        text = await self._generate(
            prompt=prompt,
            generation_config={
                "temperature": 0.2,
                "responseMimeType": "application/json",
            },
        )

        try:
            parsed = json.loads(text)
        except json.JSONDecodeError as exc:
            raise RuntimeError(f"Gemini returned invalid JSON for {schema_name}.") from exc

        if not isinstance(parsed, dict):
            raise RuntimeError(f"Gemini returned a non-object JSON payload for {schema_name}.")

        return parsed

    async def embedding(self, text: str) -> list[float]:
        if not settings.gemini_api_key:
            raise RuntimeError("Missing GEMINI_API_KEY.")

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_embedding_model}:embedContent"
        payload = {"content": {"parts": [{"text": text}]}}

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(url, headers={"x-goog-api-key": settings.gemini_api_key}, json=payload)
            response.raise_for_status()

        values = response.json().get("embedding", {}).get("values", [])
        return [float(value) for value in values]

    async def _generate(self, prompt: str, generation_config: dict[str, Any] | None = None) -> str:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": generation_config or {},
        }

        try:
            async with httpx.AsyncClient(timeout=60) as client:
                response = await client.post(url, headers={"x-goog-api-key": settings.gemini_api_key}, json=payload)
                response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            status_code = exc.response.status_code
            if status_code == 429:
                raise RuntimeError("Gemini rate limit reached. Wait a minute and try again.") from exc
            raise RuntimeError(f"Gemini API returned {status_code}.") from exc
        except httpx.HTTPError as exc:
            raise RuntimeError(f"Gemini request failed: {exc.__class__.__name__}.") from exc

        data = response.json()
        candidates = data.get("candidates") or []
        parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
        text = "".join(part.get("text", "") for part in parts)
        if not text:
            raise RuntimeError("Gemini returned an empty response.")
        return text


ai_service = AIService()
