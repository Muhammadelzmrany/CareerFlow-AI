# Live Integration Checklist

Use this checklist to switch the local MVP from development fallback mode to real Supabase and Gemini integrations.

## 1. Supabase Cloud

1. Create a Supabase project.
2. Run all files in `supabase/migrations/` in order.
3. Copy these values into `backend/.env`:

```text
SUPABASE_URL=your_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

4. Copy these values into `frontend/.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

5. Restart the backend and frontend dev servers.

The backend will then:

- Verify Supabase REST and Storage through `GET /health/integrations`.
- Upload CV files to Supabase Storage.
- Save uploaded CV metadata to `public.uploaded_cvs` when the request has a real Supabase Auth user.
- Save captured jobs to `public.jobs`.

## 2. Supabase Auth

The frontend sends the Supabase access token to FastAPI when a user is signed in. The backend verifies the token through Supabase Auth and uses the real user UUID.

Development fallback still supports `X-User-Id: demo-user`, but Supabase table writes that depend on `auth.users` require a real signed-in user UUID.

Set `INITIAL_ADMIN_EMAIL` in `backend/.env` to your own Supabase Auth email to bootstrap the first owner account, then open `/admin`.

## 3. Gemini

Add this to `backend/.env`:

```text
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-1.5-flash
GEMINI_EMBEDDING_MODEL=text-embedding-004
```

After restart, `GET /health/integrations` will call Gemini and show `connected` when the key and model work.

## 4. Chrome Extension

Load `extension/` from `chrome://extensions`.

The popup defaults to:

```text
API URL: http://localhost:8000
User ID: demo-user
```

When Supabase Auth is wired into the extension later, the extension should send a real bearer token instead of the demo user header.

## 5. Local Supabase

Supabase local requires Docker Desktop on Windows. If Docker is not installed or not running, use Supabase Cloud for the live MVP connection.
