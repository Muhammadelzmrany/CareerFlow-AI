# Chrome Extension

The MVP extension is a Manifest V3 beta companion for the main web app.

## Scope

- Detect the active job page URL and page metadata.
- Extract visible job title, company, location, description, and likely skills where possible.
- Send captured job data to the FastAPI backend.
- Show match and gap signals returned by the backend.
- Fetch profile data and tailored CV links from the backend.
- Fill common application fields only after the user clicks an explicit action.

## Out of Scope for MVP

- Auto-submitting applications.
- Bypassing login, CAPTCHA, paywalls, or site access controls.
- Storing provider API keys in the extension.
- Running AI calls directly from browser code.

## Local Loading

1. Open Chrome and go to `chrome://extensions`.
2. Enable Developer mode.
3. Choose Load unpacked.
4. Select the `extension/` folder.
5. Keep the backend running on `http://localhost:8000`.

The popup defaults to `http://localhost:8000` and `demo-user` for local testing.
