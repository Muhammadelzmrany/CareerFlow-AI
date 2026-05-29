from fastapi.testclient import TestClient

from app.main import app
from app.services.admin_service import password_issues


client = TestClient(app)


def test_password_policy_requires_strong_password() -> None:
    assert password_issues("weak")
    assert password_issues("LongerButNoNumber!")
    assert password_issues("LongerButNoSymbol1")
    assert not password_issues("StrongPass123!")


def test_admin_users_requires_auth_context() -> None:
    response = client.get("/admin/users")

    assert response.status_code == 401
    assert response.json()["detail"] == "Missing authenticated user context"
