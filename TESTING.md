# SoundBite: Supabase setup and test report

Set up and tested by Cooper on Nov 28, 2026, following `SUPABASE_SETUP.md` exactly. No application code was changed: everything below passed on the code from the "Initial code" commit.

## Supabase project (done)

- New Supabase project created on Cooper's account. Ask Cooper for the three `.env.local` values (URL, publishable key, transaction-pooler `DATABASE_URL`). They are not in this repo.
- Ran the setup SQL from section 2 once. Verified afterwards:
  - Tables `profiles`, `boards`, `sounds`, `board_sounds`, all with row level security on and direct `anon`/`authenticated` access revoked.
  - Private `sounds` bucket, 5 MB limit, audio MIME types only.
  - Storage policies `sounds_insert`, `sounds_read`, `sounds_delete`; function `can_read_sound`; trigger `on_auth_user_created`.
- Authentication: Email provider on, **Confirm email on**, Site URL `http://localhost:3000`, redirect URLs `/auth/callback` and `/auth/callback?next=/reset-password` added.
- Email templates were left as the defaults (Supabase only lets you edit them with custom SMTP). The app's default PKCE callback flow handles this, as section 5 says.
- All test accounts and test data were deleted afterwards; the project is empty and ready.

## Checks run (all passed)

`npm run lint`, `npm run typecheck`, and `npm run build` all pass.

Manual checks from section 7, run against the real Supabase project on localhost with two test accounts (A and B):

| # | Check | Result |
|---|---|---|
| 1 | Sign up, log out, log in; profile row created by the trigger | Pass |
| 2 | Upload a WAV in My sounds, stream it back (signed URL), rename it | Pass |
| 3 | Two boards, same sound on both; editing one pad (label, emoji, color, shortcut, volume) leaves the other board unchanged | Pass |
| 3 | Adding the same sound twice to one board is rejected | Pass |
| 4 | Keyboard shortcut plays the pad; Escape stops playback; typing in the edit form does not trigger sounds | Pass |
| 5 | Private board and its audio return "not found" when logged out; after publishing, both load without logging in | Pass |
| 6 | Published board appears in Explore search; after making it private it disappears; searching `%` does not match everything | Pass |
| 7 | Deleting a board keeps its sounds in My sounds; deleting a sound removes it from every board and its audio returns 404 | Pass |
| 8 | Account B cannot read, edit, publish or delete A's board, edit/remove A's pads, rename/delete A's sound, claim A's file, add A's sound to its own board, or stream A's private audio (11 attempts, all refused) | Pass |
| 9 | Non-audio file, file over 5 MB, and a 35-second clip are each rejected with a clear message; the same limits are enforced by the server when the form is bypassed | Pass |
| 9 | Duplicate keyboard shortcut on one board is rejected | Pass |
| 10 | Board page on a 375 px phone width: no sideways scroll, controls usable | Pass |

Direct Supabase checks with only the publishable key: private audio files return an error, listing the bucket returns nothing, and reading the tables over the REST API is denied.

## Things the team should know

1. **Email delivery limit.** Supabase's built-in email sender only delivers to members of the Supabase organization, and it rejects test domains. With "Confirm email" on (as the setup guide requires), signups from anyone else may fail with an email error. Before the demo, either invite Rio and Kenneth to the Supabase org, or add a custom SMTP sender (section 5 of the setup guide). Password reset emails have the same limit.
2. **Vercel deploy (section 8).** Add the same three environment variables in Vercel, then add the production Site URL and its two `/auth/callback` URLs in Supabase → Authentication → URL Configuration.
3. **Dependency advisory.** `npm audit` reports a moderate advisory for `next` 16.0.0–16.4.4 (fixed in 16.4.6) and a high one for `zod` below 4.6.6. The Next.js advisories concern `use cache`, `unstable_cache`, image optimization and Edge runtime routes, none of which this app uses. The zod fix is a major-version upgrade (v3 to v4), so it was left alone. A version bump was tried and reverted because npm rewrote large unrelated parts of the lockfile; if you want it, run `npm install --save-exact next@16.4.6 eslint-config-next@16.4.6` and review the lockfile diff before committing.
