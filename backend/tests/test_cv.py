from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services.cv_parser_service import _profile_from_payload


client = TestClient(app)


def test_upload_cv_extracts_plain_text() -> None:
    response = client.post(
        "/cv/upload",
        headers={"X-User-Id": "demo-user"},
        files={"file": ("cv.txt", b"Python React Communication", "text/plain")},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["file_name"] == "cv.txt"
    assert "Python React Communication" in data["raw_text"]

    get_response = client.get(f"/cv/{data['id']}", headers={"X-User-Id": "demo-user"})
    assert get_response.status_code == 200
    assert get_response.json()["raw_text"] == data["raw_text"]


def test_parse_cv_reports_missing_gemini_key(monkeypatch) -> None:
    monkeypatch.setattr(settings, "gemini_api_key", "")

    upload_response = client.post(
        "/cv/upload",
        headers={"X-User-Id": "demo-user"},
        files={"file": ("cv.txt", b"Python React Communication", "text/plain")},
    )

    cv_id = upload_response.json()["id"]
    parse_response = client.post(f"/cv/{cv_id}/parse", headers={"X-User-Id": "demo-user"})

    assert parse_response.status_code == 503
    assert "GEMINI_API_KEY" in parse_response.json()["detail"]


def test_profile_payload_normalizes_gemini_categorized_skills() -> None:
    profile = _profile_from_payload(
        {
            "personal_info": None,
            "skills": {"programming": ["Python", "React"], "tools": ["Supabase"]},
            "languages": "Arabic",
            "target_roles": None,
        }
    )

    assert profile.personal_info.name == ""
    assert profile.skills == ["Python", "React", "Supabase"]
    assert profile.languages == ["Arabic"]
    assert profile.target_roles == []
