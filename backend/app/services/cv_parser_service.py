from pydantic import ValidationError

from app.schemas.cv_schema import CVParseResult, MasterProfile
from app.services.ai_service import ai_service
from app.prompts.cv_parser_prompt import CV_PARSER_PROMPT

STRING_LIST_FIELDS = ("skills", "languages", "target_roles")
DICT_LIST_FIELDS = ("education", "experience", "certifications", "projects")
LIST_FIELDS = STRING_LIST_FIELDS + DICT_LIST_FIELDS
_parsed_cvs: dict[str, CVParseResult] = {}


async def parse_cv_text(user_id: str, uploaded_cv_id: str, raw_text: str) -> CVParseResult:
    cache_key = f"{user_id}:{uploaded_cv_id}"
    if cache_key in _parsed_cvs:
        return _parsed_cvs[cache_key]

    if not raw_text.strip():
        profile = MasterProfile(skills=[], target_roles=[])
        result = CVParseResult(user_id=user_id, uploaded_cv_id=uploaded_cv_id, profile=profile)
        _parsed_cvs[cache_key] = result
        return result

    payload = await ai_service.structured_json(
        prompt=f"{CV_PARSER_PROMPT}\n\nCV text:\n{raw_text[:12000]}",
        schema_name="MasterProfile",
    )
    profile = _profile_from_payload(payload)
    result = CVParseResult(user_id=user_id, uploaded_cv_id=uploaded_cv_id, profile=profile)
    _parsed_cvs[cache_key] = result
    return result


def _profile_from_payload(payload: dict) -> MasterProfile:
    normalized = dict(payload)
    if normalized.get("personal_info") is None:
        normalized["personal_info"] = {}
    for field_name in LIST_FIELDS:
        if normalized.get(field_name) is None:
            normalized[field_name] = []
        elif field_name in STRING_LIST_FIELDS:
            normalized[field_name] = _coerce_string_list(normalized[field_name])
        else:
            normalized[field_name] = _coerce_dict_list(normalized[field_name])

    try:
        return MasterProfile.model_validate(normalized)
    except ValidationError as exc:
        raise RuntimeError("Gemini returned a profile JSON shape that does not match the CV schema.") from exc


def _coerce_string_list(value: object) -> list[str]:
    items = _flatten_to_strings(value)
    seen: set[str] = set()
    clean_items: list[str] = []
    for item in items:
        clean_item = item.strip()
        if clean_item and clean_item.lower() not in seen:
            seen.add(clean_item.lower())
            clean_items.append(clean_item)
    return clean_items


def _flatten_to_strings(value: object) -> list[str]:
    if isinstance(value, list):
        flattened: list[str] = []
        for item in value:
            flattened.extend(_flatten_to_strings(item))
        return flattened
    if isinstance(value, dict):
        language = value.get("language")
        proficiency = value.get("proficiency")
        if isinstance(language, str):
            return [f"{language} ({proficiency})" if isinstance(proficiency, str) and proficiency else language]

        flattened: list[str] = []
        for nested_value in value.values():
            flattened.extend(_flatten_to_strings(nested_value))
        return flattened
    if isinstance(value, str):
        return [value]
    return []


def _coerce_dict_list(value: object) -> list[dict]:
    if isinstance(value, list):
        items: list[dict] = []
        for item in value:
            if isinstance(item, dict):
                items.append(item)
            elif item is not None:
                items.append({"name": str(item)})
        return items
    if isinstance(value, dict):
        if any(isinstance(nested_value, list) for nested_value in value.values()):
            items: list[dict] = []
            for category, nested_value in value.items():
                for item in _coerce_dict_list(nested_value):
                    item.setdefault("category", category)
                    items.append(item)
            return items
        return [value]
    if isinstance(value, str):
        return [{"name": value}]
    return []
