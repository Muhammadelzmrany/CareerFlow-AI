# MVP Scope

## Goal

The first version proves one complete user journey:

1. User signs in.
2. User completes onboarding.
3. User uploads a CV.
4. System extracts and parses CV content.
5. System generates a CV score and improvement report.
6. System recommends career paths.
7. System lists suitable jobs.
8. System calculates job match scores.
9. System creates a gap analysis and learning plan.
10. System generates a tailored CV PDF.
11. User saves the application in a tracker.
12. User can capture a job page and trigger assisted form filling through the Chrome extension.

## Included

- Supabase authentication and user profile onboarding
- CV upload, text extraction, structured parsing, and master profile storage
- CV score with improvement suggestions
- Career path recommendations
- Manual CSV job import
- Targeted job collection workers for the first supported sources
- Job matching with transparent reasons
- Gap analysis with short learning plan
- Tailored CV HTML/PDF generation
- Application tracker statuses and notes
- Chrome Extension Manifest V3 beta for job capture, match preview, and user-triggered form filling

## Deferred

- Gmail tracking
- Server-side auto-apply agents
- Google Sheets sync
- Voice interview
- Mobile app
- Payment system
- Large-scale scraping pipeline

## Product Rules

- The frontend never calls AI providers directly.
- The extension never calls AI providers directly.
- Prompts live only in the backend.
- AI must not invent experience, certifications, companies, or dates.
- Scraping workers stay separate from API routes.
- CSV import stays available as a fallback for job data.
- Extension form filling requires explicit user action and must not auto-submit applications in the MVP.
