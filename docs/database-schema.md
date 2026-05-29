# Database Schema

CareerFlow AI uses Supabase PostgreSQL as the system of record.

Identity is owned by `auth.users`. The application mirrors safe user metadata into `public.users` through a database trigger, then every user-owned table references `public.users(id)`.

## Extensions

- `pgcrypto`: UUID generation
- `vector`: Gemini embedding search through pgvector
- `pg_trgm`: fast fuzzy search over job titles and companies

## Enum Types

- `experience_level`: `student`, `internship`, `entry`, `junior`, `mid`, `senior`
- `work_type`: `onsite`, `remote`, `hybrid`
- `english_level`: `beginner`, `intermediate`, `advanced`, `fluent`
- `application_status`: `saved`, `applied`, `interview`, `assessment`, `offer`, `rejected`, `accepted`, `archived`
- `processing_status`: `pending`, `processing`, `completed`, `failed`

## Core Tables

### users

Mirror of Supabase Auth user metadata.

- `id uuid primary key references auth.users`
- `email`
- `full_name`
- `avatar_url`
- `created_at`
- `updated_at`

### user_profiles

One row per user for onboarding and matching preferences.

- `user_id unique`
- `college`
- `graduation_year`
- `experience_level`
- `target_field`
- `preferred_work_type`
- `preferred_location`
- `expected_salary`
- `english_level`
- `skills text[]`

### uploaded_cvs

Original uploaded files and parser state.

- `user_id`
- `file_name`
- `file_url`
- `storage_path`
- `file_type`: `pdf` or `docx`
- `file_size_bytes`
- `raw_text`
- `status`
- `error_message`
- `metadata jsonb`

### master_profiles

Structured CV profile produced from parsing.

- `uploaded_cv_id unique`
- `profile_json jsonb`
- `skills text[]`
- `education jsonb`
- `experience jsonb`
- `languages text[]`
- `certifications jsonb`
- `projects jsonb`
- `target_roles text[]`
- `profile_embedding vector(768)`

### cv_scores

Score report per uploaded CV.

- `uploaded_cv_id unique`
- `overall_score`
- `ats_score`
- `grammar_score`
- `design_score`
- `skills_score`
- `experience_score`
- `missing_sections text[]`
- `improvement_suggestions text[]`
- `report_json jsonb`

### career_path_recommendations

Stored top career paths per user.

- `user_id`
- `title`
- `fit_score`
- `reason`
- `first_role`
- `required_skills text[]`
- `rank`

### jobs

Internal job board. Starts with manual CSV import.

- `title`
- `company`
- `location`
- `description`
- `requirements`
- `skills text[]`
- `work_type`
- `experience_level`
- `salary_min`
- `salary_max`
- `source_name`
- `source_url`
- `job_quality_score`
- `quality_flags text[]`
- `job_embedding vector(768)`
- `is_active`

### job_matches

One match report per user/job pair.

- `user_id`
- `job_id`
- `match_score`
- `skills_score`
- `experience_score`
- `location_score`
- `education_score`
- `semantic_score`
- `matched_skills text[]`
- `missing_skills text[]`
- `match_reasons text[]`
- `risk_notes text[]`
- `match_json jsonb`

### gap_reports

Skill gap and short learning plan.

- `user_id`
- `job_id`
- `missing_skills text[]`
- `learning_plan jsonb`
- `readiness_score`

### tailored_cvs

Generated HTML/PDF CV versions.

- `user_id`
- `job_id`
- `html_content`
- `pdf_url`
- `pdf_storage_path`
- `template_name`
- `version`
- `ai_guardrails jsonb`

### applications

Application tracker.

- `user_id`
- `job_id`
- `tailored_cv_id`
- `status`
- `notes`
- `applied_at`
- `last_follow_up_at`

## Security

Row Level Security is enabled on every app table.

- Users can read their own `public.users` row.
- `public.users` is write-protected for normal users and updated by the auth trigger.
- Users can manage only rows where `user_id = auth.uid()`.
- Authenticated users can read active jobs.
- Backend admin operations, job import, and AI-generated writes should use the Supabase service role key.

## Storage

Private buckets:

- `cvs`
- `tailored-cvs`

Storage policies require the first folder segment to match the authenticated user ID.

```text
cvs/{user_id}/{uploaded_cv_id}/original.pdf
tailored-cvs/{user_id}/{job_id}/{tailored_cv_id}.pdf
```

## Migration Files

Located in `supabase/migrations/`:

- `202605280001_init_schema.sql`
- `202605280002_storage.sql`
- `202605280003_seed_jobs.sql`
