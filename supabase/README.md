# CareerFlow AI Supabase Setup

This folder contains the production-oriented PostgreSQL schema for the MVP.

## Apply Migrations

Option 1: Supabase SQL Editor

1. Open your Supabase project.
2. Go to SQL Editor.
3. Run migration files in order from `supabase/migrations/`.

Option 2: Supabase CLI

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

## Storage Path Convention

Original CV files:

```text
cvs/{user_id}/{uploaded_cv_id}/original.pdf
cvs/{user_id}/{uploaded_cv_id}/original.docx
```

Generated tailored CV PDFs:

```text
tailored-cvs/{user_id}/{job_id}/{tailored_cv_id}.pdf
```

## Security Model

- Supabase Auth owns identity in `auth.users`.
- `public.users` mirrors basic auth user metadata.
- Row Level Security is enabled on every app table.
- Users can read/write only their own candidate data.
- Jobs are readable by authenticated users.
- Job import, admin edits, and system writes should use the Supabase service role key from the backend only.

## Required Environment Variables

Backend:

```text
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_CV_BUCKET=cvs
SUPABASE_TAILORED_CV_BUCKET=tailored-cvs
```

Frontend:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
