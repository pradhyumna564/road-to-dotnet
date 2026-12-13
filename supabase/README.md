# Accounts (login, registration, your own progress)

The site works without this: signed out, it shows the sample progress in `data/progress.json`.
Fill in a Supabase project and every visitor can create an account and track their own progress
(topics started/completed, "What you'll learn" ticks, solved problems, revision schedule, journal).

## One-time setup (about 5 minutes, free tier is enough)

1. Go to https://supabase.com, sign in, **New project**. Pick any name, a database password (keep it), and a region near you.
2. When it's ready: **SQL Editor → New query**, paste all of [`schema.sql`](schema.sql), press **Run**.
   This creates the `user_progress` table and the Row Level Security rules that let each user see only their own row.
3. **Authentication → URL Configuration**:
   - **Site URL**: `https://pradhyumna564.github.io/road-to-dotnet/`
   - **Redirect URLs**: add `https://pradhyumna564.github.io/road-to-dotnet/` and `http://localhost:5173/`
   (Confirmation and password-reset emails send people back here.)
4. **Authentication → Sign In / Providers → Email**: leave it on. "Confirm email" on = people must click a link before first sign-in (recommended).
5. **Project Settings → API** (or the **Connect** button): copy the **Project URL** and the **anon / publishable** key
   into `assets/config.js`. Never use the `service_role` / secret key in the site.
6. Commit and push. The **Sign in** button appears in the top bar.

## How it works

- `assets/auth.js` wraps `supabase-js` (email + password, PKCE flow).
- `assets/app.js` swaps the progress it shows: signed out → `data/progress.json`; signed in → that user's row.
- Buttons on topic pages (Start / Mark complete / I revised it today / Reset) and problem pages
  (Mark solved / Revisit / Re-solved) update the row, using the same rules as `tools/progress.mjs`.
- The free tier's built-in email sender is rate-limited (a few emails per hour). For more users, add your own SMTP in
  **Authentication → Emails → SMTP Settings**.
