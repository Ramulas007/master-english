# Student State and Progress

The current academy prototype stores student learning state in browser `localStorage`, with each key namespaced by the authenticated user ID. This keeps practice totals, mastery, mistakes, saved vocabulary, attempts, and an in-progress practice session separate when accounts are used in the same browser.

This is browser-local storage, not a server account record: it does not sync across devices and can be removed when browser data is cleared. Shared, unscoped state created by older versions is not assigned to a user automatically because its owner cannot be verified. It remains untouched in the browser but is not shown as a student's account progress.

Account credentials and MCQ attempts are stored separately on the server under `data/auth/` and `data/mcq-attempts/`. The server requires a `SESSION_SECRET` environment variable containing at least 32 bytes. These JSON-file stores support one persistent application instance only; they are not suitable for ephemeral/serverless hosting, multiple instances, or production backup and recovery.

Accounts created by the earlier browser-only prototype are migrated to the server when that account next signs in. Until then, their legacy credentials may remain in that browser's local storage; legacy demo credentials are removed when a signed-in profile is cached.

The seeded demo student's starting profile, mastery, and recovery items are sample values and are identified as demo data in the academy UI. For newly registered students, progress values start empty and are derived from recorded practice answers. Readiness estimates are not calculated from those answers in this prototype.
