from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_api_root_returns_navigation_links() -> None:
    response = client.get("/")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "running"
    assert data["frontend"] == "http://127.0.0.1:3000"
    assert data["health"] == "http://127.0.0.1:8001/health"
    assert data["integrations"] == "http://127.0.0.1:8001/health/integrations"
