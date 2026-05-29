# MVP Roadmap

This roadmap turns CareerFlow AI into a working beta in 12 weeks. The MVP proves the core job-seeker workflow first, then adds targeted job collection and a user-triggered Chrome extension.

## Core Tools

| Area | Tools |
| --- | --- |
| Project and development | GitHub, VS Code, Notion or Trello, Postman |
| Backend and AI | Python, FastAPI, Gemini API, Pydantic |
| Database and auth | Supabase PostgreSQL, Supabase Auth, Supabase Storage, pgvector |
| Frontend and extension | Next.js/React, Tailwind CSS, Chrome Extension Manifest V3, Vanilla JavaScript |
| Deployment | Vercel for frontend, Render or Railway for backend, Supabase for data |

## Week-by-Week Plan

### Phase 0: Setup and Roles (Week 1)

- Split ownership between backend/AI and frontend/extension work.
- Set up GitHub access, branch rules, and local development instructions.
- Create the task board and break the MVP into tickets.
- Confirm environment variables, API keys, and deployment accounts.

### Phase 1: AI Core and Database (Weeks 2-4)

**Week 2**

- Configure Supabase.
- Create the core tables for users, master profiles, jobs, and applications.
- Enable pgvector and prepare vector columns for matching.
- Add row-level security policies before beta data is stored.

**Week 3**

- Build the FastAPI service foundation.
- Implement CV upload and text extraction.
- Parse PDF/DOCX CV content through the backend AI service.
- Validate AI output with Pydantic before writing structured profile data.

**Week 4**

- Implement CV tailoring and gap analysis prompts.
- Compare the master profile JSON with a target job description.
- Generate tailored CV HTML from a server-side template.
- Convert HTML to a downloadable PDF with WeasyPrint.
- Test backend endpoints with Postman.

### Phase 2: Jobs Engine and Chrome Extension (Weeks 5-7)

**Week 5**

- Build custom job collection workers for the first target sources.
- Store normalized job title, company, location, description, skills, source URL, and source metadata.
- Keep CSV import as a fallback path for job data.

**Week 6**

- Build the Chrome Extension Manifest V3 foundation.
- Detect the active job page URL and page metadata.
- Send captured job data to the FastAPI backend.
- Show match and gap signals in the extension UI.

**Week 7**

- Add user-triggered form filling for common application fields.
- Fetch profile data and tailored CV links from the backend.
- Fill fields only after explicit user action.
- Never auto-submit an application in the MVP.

### Phase 3: Dashboard, Integration, and Beta (Weeks 8-10)

**Week 8**

- Build Supabase Auth screens and onboarding.
- Build CV upload and master profile generation screens.
- Connect frontend services to the backend API.

**Week 9**

- Build the dashboard with job cards and match score colors.
- Build gap analysis views with recommended learning resources.
- Build the application tracker.

**Week 10**

- Deploy the frontend to Vercel.
- Deploy the backend to Render or Railway.
- Configure production Supabase settings.
- Prepare Chrome Web Store developer setup and beta distribution.
- Open the product to beta testers and collect feedback.

### Phase 4: Stabilization (Weeks 11-12)

- Fix beta bugs and broken user journeys.
- Add focused tests for the riskiest backend and frontend flows.
- Review security, RLS policies, file storage permissions, and AI cost controls.
- Improve logs, error messages, and retry behavior.
- Prepare a short beta report with usage, feedback, and the next product bets.

## MVP Guardrails

- The frontend and extension never call AI providers directly.
- Prompts, API keys, and file processing stay in the backend.
- AI output must be validated with Pydantic before persistence.
- The AI must not invent experience, certifications, companies, dates, or application history.
- Scrapers must run as workers, not inside API request handlers.
- Job collection must respect source terms and avoid bypassing access controls.
- The extension may fill fields only after the user clicks an explicit action.
- The MVP must not auto-submit applications.

## Post-MVP Roadmap

### Next-Generation AI Mock Interview

- Move from text-only interview practice to real-time voice and video.
- Use a multimodal live AI API for interactive interview sessions.
- Explore OpenCV-based feedback for posture, eye contact, and confidence signals after privacy review.

### AI Agents for Auto-Applying

- Move from user-triggered extension workflows to server-side agents.
- Use LangChain-style agents with managed browser automation such as Browserbase or cloud Playwright.
- Generate a daily report showing jobs found, CVs tailored, and applications prepared or submitted.

### Local and Hybrid LLMs

- Reduce external API dependency and improve privacy.
- Evaluate open models such as Llama and Mistral for private parsing, matching, and Arabic hiring context.
- Fine-tune only after enough consented, high-quality training data exists.

### B2B Recruiter Portal

- Add a recruiter-facing product for companies.
- Let companies post roles and receive AI-ranked candidate shortlists.
- Reuse match scores, gap analysis, and mock interview signals for recruiter workflows.

### Monetization

- Add flexible pay-per-application packages.
- Add premium resume templates.
- Add company subscriptions for recruiter access and candidate discovery.
