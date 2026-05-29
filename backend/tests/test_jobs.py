from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_capture_job_returns_normalized_job() -> None:
    response = client.post(
        "/jobs/capture",
        json={
            "title": "Frontend Intern",
            "company": "CareerFlow",
            "location": "Cairo",
            "description": "React internship role.",
            "requirements": "React, communication",
            "skills": ["React", "Communication"],
            "source_name": "extension",
            "source_url": "https://example.com/jobs/1",
            "page_title": "Frontend Intern - CareerFlow",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Frontend Intern"
    assert data["source_name"] == "extension"

    get_response = client.get(f"/jobs/{data['id']}")
    assert get_response.status_code == 200
    assert get_response.json()["company"] == "CareerFlow"


def test_import_jobs_csv_imports_rows() -> None:
    csv_content = (
        "title,company,location,description,requirements,skills,work_type,experience_level,salary_min,salary_max,source_url\n"
        "Data Analyst,Delta Data,Cairo,Analyze reports,Excel and SQL,Excel;SQL,remote,entry,9000,14000,https://example.com/data\n"
    )

    response = client.post(
        "/jobs/import-csv",
        files={"file": ("jobs.csv", csv_content, "text/csv")},
    )

    assert response.status_code == 200
    assert response.json()["imported"] == 1

    jobs_response = client.get("/jobs")
    assert jobs_response.status_code == 200
    assert any(job["title"] == "Data Analyst" for job in jobs_response.json())
