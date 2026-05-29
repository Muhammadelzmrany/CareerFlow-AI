# CareerFlow AI

CareerFlow AI helps early-career users move from a raw CV to a focused job application workflow:

Login -> Onboarding -> Upload CV -> Parse CV -> Score CV -> Career Path -> Job Matching -> Gap Analysis -> Tailored CV PDF -> Application Tracker -> Extension-assisted application flow.

## Stack

- Frontend: Next.js, Tailwind CSS, shadcn/ui-ready structure, Lucide React
- Backend: FastAPI, Pydantic
- Database/Auth/Storage: Supabase PostgreSQL, Auth, Storage, pgvector
- AI: Gemini API and Gemini Embeddings
- CV parsing: PyMuPDF, python-docx
- PDF generation: Jinja2, WeasyPrint
- Testing: Pytest, Playwright

## Repository Layout

```text
frontend/   Next.js app
backend/    FastAPI app
docs/       MVP, architecture, database, and API docs
extension/  Chrome extension MVP notes
```

## Screenshots

![Login](docs/screenshots/login.png)

![Dashboard](docs/screenshots/dashboard.png)

![Upload CV](docs/screenshots/upload-cv.png)

![Settings](docs/screenshots/settings.png)

![Admin](docs/screenshots/admin.png)

## Local Development

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

On Windows PowerShell, use `npm.cmd` and `supabase.cmd` if script execution is disabled:

```powershell
npm.cmd run dev
supabase.cmd --version
```

Chrome extension:

```text
Open chrome://extensions -> Developer mode -> Load unpacked -> select extension/
```

## MVP Scope

The first version focuses on one complete job-seeker journey, then adds targeted job collection and a user-triggered Chrome extension for beta testing. Full server-side auto-apply agents, Gmail tracking, Google Sheets sync, voice interview, mobile apps, and payments remain post-MVP.

See `docs/roadmap.md` for the 12-week MVP plan.
See `docs/live-integration.md` for the real Supabase, Gemini, and extension connection checklist.
See `docs/auth-security.md` for login, password, OAuth, and admin security notes.

## Database

The Supabase schema lives in `supabase/migrations/`.

Run the migrations in order, then follow `docs/database-setup.md` to configure environment variables.
