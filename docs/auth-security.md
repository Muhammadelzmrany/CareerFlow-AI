# Authentication and Admin Security

CareerFlow AI uses Supabase Auth for password and OAuth identity. Application tables do not store passwords.

## Passwords

- Passwords are submitted only to Supabase Auth.
- `public.users` mirrors safe metadata only: email, full name, avatar URL.
- No password hashes, password reset tokens, OAuth tokens, or provider secrets are stored in application tables.
- The UI and backend enforce a minimum password policy for email/password accounts and admin-created accounts.

## Login Methods

Supported UI flows:

- Email and password sign in.
- Email and password registration.
- Password reset email.
- Password change from the account security page.
- Google OAuth through Supabase.
- Facebook OAuth through Supabase.

Supabase project settings still need provider credentials, redirect URLs, email templates, and optional CAPTCHA/MFA.

## Admin Accounts

Admin access uses `public.admin_users`:

- `owner`: can manage admin accounts.
- `admin`: full app operations after the MVP hardens permissions.
- `support`: limited support role reserved for later.

To bootstrap the first owner:

1. Create/sign in with your own Supabase Auth account.
2. Set `INITIAL_ADMIN_EMAIL` in `backend/.env` to your account email.
3. Restart the backend.
4. Open `/admin` while signed in. The backend will promote that exact email to `owner`.
5. Use the Admins page to create more admin accounts.

## Security Controls In Code

- Backend verifies Supabase bearer tokens before trusting user IDs.
- Service-role key is used only in FastAPI.
- Admin APIs require a real Supabase session, not `demo-user`.
- Admin account changes are written to `security_audit_events`.
- RLS is enabled on user-owned tables.
- Storage buckets are private and scoped by user ID.

## Supabase Dashboard Checklist

- Add `http://localhost:3000` and production URLs to Auth redirect allowlist.
- Enable Google and Facebook providers with their official credentials.
- Enable email confirmation for public signups.
- Configure password reset email templates.
- Consider CAPTCHA, MFA, and leaked-password protection before production.
- Keep `SUPABASE_SERVICE_ROLE_KEY` out of frontend, extension, and public logs.
