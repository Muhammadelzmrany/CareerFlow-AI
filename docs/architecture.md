# Architecture

## High-Level Flow

```text
Next.js frontend
  -> FastAPI backend
    -> Supabase Auth/PostgreSQL/Storage
    -> Gemini API
    -> PDF generation service

Chrome Extension MV3
  -> FastAPI backend
    -> Supabase Auth/PostgreSQL/Storage

Job collection workers
  -> Supabase Jobs
```

## Frontend

The frontend owns UI, routing, auth screens, dashboards, forms, and calling the backend API.

Key folders:

- `app/`: route segments
- `components/`: reusable UI and domain components
- `services/`: API clients
- `types/`: shared TypeScript models
- `lib/`: Supabase client and utility helpers

## Backend

The backend owns all business logic, AI calls, parsing, scoring, matching, PDF generation, and storage writes.

Key boundaries:

- All AI calls go through `app/services/ai_service.py`.
- All storage calls go through `app/services/storage_service.py`.
- All PDF work goes through `app/services/pdf_service.py`.
- Prompts live in `app/prompts/`.
- Request and response contracts live in `app/schemas/`.

Background workers own job collection and future automation tasks. They should not run inside API request handlers.

## Chrome Extension

The extension owns active-tab job capture, match preview, and user-triggered form filling. It talks only to the FastAPI backend, uses the browser session or an explicit token flow for auth, and must not submit applications automatically in the MVP.

## Data

Supabase PostgreSQL stores user profiles, CV metadata, structured master profiles, scores, jobs, matches, gap reports, tailored CVs, and applications.

Supabase Storage stores original CV files and generated PDF files.

pgvector supports semantic matching after the basic MVP data flow is working.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database/Auth/Storage: Supabase
