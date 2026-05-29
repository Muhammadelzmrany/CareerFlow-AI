# Database Setup

## 1. Create Supabase Project

Create a Supabase project, then copy:

- Project URL
- anon public key
- service role key

## 2. Run Migrations

Run these files in order from `supabase/migrations/`:

1. `202605280001_init_schema.sql`
2. `202605280002_storage.sql`
3. `202605280003_seed_jobs.sql`
4. `202605290001_admin_auth.sql`

Use the Supabase SQL Editor or the Supabase CLI.

## 3. Add Backend Environment

Create `backend/.env`:

```text
APP_NAME=CareerFlow AI
APP_ENV=development
BACKEND_CORS_ORIGINS=http://localhost:3000

SUPABASE_URL=your_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_CV_BUCKET=cvs
SUPABASE_TAILORED_CV_BUCKET=tailored-cvs

GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-1.5-flash
GEMINI_EMBEDDING_MODEL=text-embedding-004
```

## 4. Add Frontend Environment

Create `frontend/.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

## 5. Verify

After migrations, check that:

- `public.jobs` has seed rows.
- `storage.buckets` has `cvs` and `tailored-cvs`.
- RLS is enabled on app tables.
- A new Supabase Auth user creates a matching `public.users` row.

## Notes

Do not expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend. It belongs only in the backend.
