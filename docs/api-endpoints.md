# API Endpoints

## Health

- `GET /health`
- `GET /health/integrations`

## Admin

- `GET /admin/users`
- `POST /admin/users`
- `PATCH /admin/users/{user_id}`

## Profile

- `POST /profile/onboarding`
- `GET /profile/me`
- `PATCH /profile/me`

## CV

- `POST /cv/upload`
- `GET /cv/{cv_id}`
- `POST /cv/{cv_id}/parse`
- `POST /cv/{cv_id}/score`
- `GET /cv/{cv_id}/score`

## Career Path

- `POST /career-path/recommend`
- `GET /career-path/me`

## Jobs

- `POST /jobs/import-csv`
- `POST /jobs/capture`
- `GET /jobs`
- `GET /jobs/{job_id}`

## Matching

- `POST /jobs/{job_id}/match`
- `GET /jobs/{job_id}/match`
- `GET /jobs/matches/me`

## Gap Analysis

- `POST /jobs/{job_id}/gap-analysis`
- `GET /jobs/{job_id}/gap-analysis`

## CV Tailoring

- `POST /jobs/{job_id}/tailor-cv`
- `GET /tailored-cvs`
- `GET /tailored-cvs/{tailored_cv_id}`

## Applications

- `POST /applications`
- `GET /applications`
- `PATCH /applications/{application_id}`
- `DELETE /applications/{application_id}`
