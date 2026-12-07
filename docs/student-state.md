# Student State and Progress

The current academy prototype stores student learning state in browser `localStorage`, with each key namespaced by the authenticated user ID. This keeps practice totals, mastery, mistakes, saved vocabulary, attempts, and an in-progress practice session separate when accounts are used in the same browser.

This is browser-local storage, not a server account record: it does not sync across devices and can be removed when browser data is cleared. Shared, unscoped state created by older versions is not assigned to a user automatically because its owner cannot be verified. It remains untouched in the browser but is not shown as a student's account progress.

In local development, account credentials and payment transactions are stored in `data/auth/users.json`; MCQ attempts are stored separately in `data/mcq-attempts/attempts.json`. These JSON-file stores support one persistent application instance only.

On Netlify, account credentials and payment transactions use Netlify Database (Postgres), with schema managed by the SQL migration in `netlify/database/migrations/`. Netlify provisions and applies the migration during deployment. Set `SESSION_SECRET` in the Netlify site environment variables for the Functions scope; it must contain at least 32 bytes. The local `.env.local` file is not uploaded to Netlify. MCQ attempts still use the JSON-file store and are not durable across Netlify serverless invocations.

Accounts created by the earlier browser-only prototype are migrated to the server when that account next signs in. Until then, their legacy credentials may remain in that browser's local storage; legacy demo credentials are removed when a signed-in profile is cached.

The production demo student account is sample data and is available through the demo button or with `student@masterenglish.com` / `password123`. Demo admin sign-in remains disabled in production. Accounts previously stored only in local development files are not automatically transferred to Netlify; users must sign up again or migrate a legacy browser account by signing in from the browser that still has it.

The seeded demo student's starting profile, mastery, and recovery items are sample values and are identified as demo data in the academy UI. For newly registered students, progress values start empty and are derived from recorded practice answers. Readiness estimates are not calculated from those answers in this prototype.
