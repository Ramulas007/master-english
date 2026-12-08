# Master English — Project Summary

## What this project is

Master English is a web-based English learning and exam-preparation platform, focused on students preparing for university admission and competitive recruitment exams in Bangladesh. It combines public information pages, an authenticated student academy, a multiple-choice question bank, and a small editorial CMS.

## Technology

- Next.js 16 App Router with React 19 and TypeScript
- Tailwind CSS 4 for styling
- JSON files for question content and local development data
- Netlify Database (Postgres) for account and payment-transaction data when deployed on Netlify
- HMAC-signed session tokens stored in HttpOnly cookies

## Main areas

- **Public site:** landing page, about, pricing, contact, privacy, terms, and refund policy.
- **Accounts:** sign-up, login, onboarding, and account/session management.
- **Student academy:** dashboard, learning topics, practice, mistake review, vocabulary, exam catalog, MCQ exams, study plan, progress, and profile.
- **Exam system:** topic selection, configurable MCQ attempts, question/answer APIs, submission, results, review, and reporting.
- **Admin CMS:** dashboard, question editor, and content-review queue. Admin routes are restricted to editorial/admin roles.

## Website structure and routes

The route groups in `src/app/` separate the public site, authentication, and student academy layouts. Parentheses in the tree are Next.js route groups and do not appear in the URL.

```text
/
├── Public website
│   ├── /                         Home / marketing landing page
│   ├── /about                    Academy information
│   ├── /pricing                  Plans and pricing
│   ├── /contact                  Contact form/information
│   ├── /privacy                  Privacy policy
│   ├── /terms                    Terms of service
│   └── /refund-policy            Refund policy
│
├── Account and onboarding
│   ├── /signup                   Create a student account
│   ├── /login                    Sign in
│   ├── /forgot-password          Password recovery screen
│   └── /onboarding               Exam goal, study routine, and baseline
│
├── Student academy (signed in)
│   ├── /dashboard                Study overview and shortcuts
│   ├── /learn                    Browse learning topics
│   │   └── /learn/[topicId]      Topic lesson and practice entry
│   ├── /practice                 Topic/difficulty practice
│   │   └── /practice/mistakes    Review missed questions
│   ├── /vocabulary                Vocabulary practice and saved words
│   ├── /exams                    Exam catalog and MCQ entry
│   │   ├── /exams/[examId]       Competitive exam/model-test route
│   │   └── /exams/mcq            MCQ topic bank
│   │       ├── /create           Configure an MCQ attempt
│   │       ├── /attempt/[id]     Active attempt
│   │       └── /results/[id]     Score and answer review
│   ├── /study-plan               Suggested study focus
│   ├── /progress                 Learning activity and mastery views
│   └── /profile                  Account and exam-goal settings
│
├── Editorial CMS (editor/reviewer/admin roles)
│   ├── /admin                    CMS dashboard
│   ├── /admin/questions          Question editor
│   └── /admin/review             Content review queue
│
└── System pages
    ├── /403                      Authenticated but unauthorized
    └── not-found / error         Not-found and application error states
```

The exam APIs live under `/api/exams/` and support starting attempts, loading attempt state/questions, saving answers, submitting, retrieving results/reviews, and recording reports or focus events. Authentication and content-review APIs are separate. APIs are not part of the visible page navigation.

## Application-wide wireframes

These are structural wireframes: they show the current information hierarchy and navigation regions, not exact spacing, color, or every page-specific card.

### Public website

```text
DESKTOP
+------------------------------------------------------------------+
| Brand             Home  About Academy  Pricing  Contact  Log in |
|                                                    [Start Free]  |
+------------------------------------------------------------------+
|                                                                  |
|                   Page-specific public content                  |
|        Home: headline, value proposition, CTAs, feature areas     |
|        About / Pricing / Contact / policy content                 |
|                                                                  |
+------------------------------------------------------------------+
|                         Public footer                            |
+------------------------------------------------------------------+

MOBILE
+-----------------------------------+
| Brand                    [Menu]   |
+-----------------------------------+
|       Expanded navigation drawer  |
| Home / About / Pricing / Contact  |
| [Start Learning Free] [Log In]    |
+-----------------------------------+
|      Page content, one column     |
+-----------------------------------+
|             Footer                |
+-----------------------------------+
```

### Student academy

```text
DESKTOP
+----------------------+-------------------------------------------+
| Brand                |                                           |
| Search topics (Cmd-K)|                Current page               |
| Target exam           | Dashboard / lesson / practice / results   |
|                      |                                           |
| Dashboard            | Page-specific content                     |
| Learn                |                                           |
| Practice             |                                           |
| Mistakes             |                                           |
| Vocabulary           |                                           |
| Mock Exams           |                                           |
| Study Plan           |                                           |
| Progress             |                                           |
| Profile              |                                           |
|                      |                                           |
| Streak / XP / account|                                           |
+----------------------+-------------------------------------------+

MOBILE
+-----------------------------------+
| Brand       [Search] [Streak] [Me] |
+-----------------------------------+
|           Current page            |
|           One-column content      |
|                                   |
+-----------------------------------+
| Dashboard | Learn | Practice | Exams | More |
+-----------------------------------+
```

On mobile, the `More` menu contains Mistakes, Vocabulary, Study Plan, Progress, and Profile. During a live exam route, the academy sidebar and mobile navigation are hidden to reduce distractions.

### Login and onboarding

```text
LOGIN (wide screens)
+-------------------------------+----------------------------------+
| Welcome / product context     | Sign in form                     |
| Demo access (where enabled)   | Email or phone                   |
|                               | Password                         |
|                               | [Sign in] [Forgot password?]     |
+-------------------------------+----------------------------------+

ONBOARDING (three sequential steps)
+--------------------------------------------------------------+
| Progress: Step 1 of 3 / Step 2 of 3 / Step 3 of 3            |
| 1. Target exam                                                |
| 2. Daily study minutes and target date                        |
| 3. Self-reported English level                                |
| [Back]                                       [Continue/Finish] |
+--------------------------------------------------------------+
```

On narrow screens the login panels stack vertically. Onboarding saves an account-scoped browser draft and restores it when the student returns.

### MCQ exam experience

```text
EXAM HUB -> TOPICS -> SETUP -> ACTIVE ATTEMPT -> RESULTS

Hub: intro and scoring distinction, MCQ bank entry, exam/model-test cards
Topics: topic total, search, topic cards
Setup: topic selection, question count, duration, ordering/options, preview

ACTIVE ATTEMPT (desktop)
+---------------------------------------------------------------+
| Timer / attempt status                                        |
+--------------------------------------+------------------------+
| Question and answer options          | Question palette       |
|                                      | answered / marked /    |
| [Previous] [Mark] [Next]             | unanswered             |
+--------------------------------------+------------------------+
| Focus/visibility notice                                      |
+---------------------------------------------------------------+

ACTIVE ATTEMPT (mobile)
+-----------------------------------+
| Compact header / timer            |
| Question and answer options       |
| Previous / Mark / Next            |
| Collapsible question palette      |
| Focus/visibility notice           |
+-----------------------------------+

RESULTS
+---------------------------------------------------------------+
| Score, correct/wrong/unanswered, percentage, time taken        |
| Per-topic results                                              |
| Expandable question review                                     |
| [Retake] [Create another exam]                                 |
+---------------------------------------------------------------+
```

The setup and results screens retain academy navigation; active attempts use the distraction-reduced layout. Before submission, the client receives questions and options without the answer key. Correct answers and scoring are returned after server-side submission.

### Admin CMS

```text
DESKTOP
+----------------------+-------------------------------------------+
| Brand                | CMS dashboard / selected workspace        |
| CMS Dashboard        |                                           |
| Question Editor      |                                           |
| Review Queue         |                                           |
| Student App link     |                                           |
| Log out              |                                           |
+----------------------+-------------------------------------------+

MOBILE
+-----------------------------------+
| Brand / CMS           [Student App]|
+-----------------------------------+
|       Selected CMS page           |
+-----------------------------------+
```

## User experience flows

### 1. New student: discovery to first study session

```text
Public home
   -> Explore About / Pricing (optional)
   -> Start Free / Sign up
   -> Create account
   -> Onboarding: choose target exam
   -> Onboarding: choose daily study time and optional target date
   -> Onboarding: select self-reported level
   -> Save preferences
   -> Student dashboard
   -> Choose Learn, Practice, or Exams
```

If a visitor tries to open a protected academy route, the app sends them to sign in and preserves the requested destination. After sign-in, a student who has not completed onboarding is sent through onboarding first, then returned to that destination. Authenticated students are redirected away from login/sign-up to the academy.

### 2. Returning student: daily learning loop

```text
Dashboard
   -> Pick a topic from Learn, a recommendation, or Practice
   -> Read the topic lesson
   -> Start targeted practice
   -> Answer questions and record confidence/feedback
   -> Update local practice, mastery, activity, XP, or mistake state
   -> Review a missed question or continue to another topic
   -> Check Progress / Study Plan
   -> Return to dashboard
```

Students can also enter practice directly, revisit unresolved mistakes, save vocabulary, and update their exam goal from Profile. The current learning-state store is browser-local and account-namespaced; it does not provide cross-device synchronization.

### 3. MCQ practice exam

```text
Exams
   -> MCQ question bank
   -> Search/select one or more topics
   -> Configure count, time limit, question order, and option shuffle
   -> Start attempt
   -> Answer, navigate with the palette, optionally mark questions
   -> Submit attempt
   -> See score, topic breakdown, and answer review
   -> Retake or configure a new attempt
```

An active attempt is associated with the signed-in user. The server checks answers and produces the result at submission. Attempt records are file-backed rather than stored in a production-grade shared database, so this flow is currently a prototype for single-instance use.

### 4. Editorial content review

```text
Editor / reviewer / admin signs in
   -> Open /admin
   -> Review CMS dashboard
   -> Open question editor or review queue
   -> Inspect/edit question content and review status
   -> Return to dashboard or student app
```

The `/admin` route family is role-gated. Students who try to access it receive the forbidden page; unauthenticated visitors are sent to sign in.

## Learning and question data

- Prepared question data is stored as topic-specific JSON under `data/questions/`, with `data/questions/topics.json` as the topic manifest. The current manifest records 11,211 questions across 59 topics.
- `npm run prepare:mcq-data` prepares topic files from the local source file `src/mcq-json/master-english-mcq-full-serial.json`. The source and server answer key are not intended for public/client use.
- Exam APIs return questions and options before submission; answer-key access and scoring stay on the server. The answer key is read from the ignored local file `src/mcq-json/answer-key-server-full.json` or from the server-only `MASTER_ENGLISH_ANSWER_KEY_PATH` deployment setting.
- The exam catalog defines supported exam configurations, including duration, question count, marking, and syllabus descriptions.

## Accounts and student state

- Sessions use an HMAC-signed cookie; `SESSION_SECRET` must be at least 32 bytes.
- In local development, account credentials and payment transactions are stored in `data/auth/users.json`. On Netlify, these are stored in the Netlify Postgres database created by the migration under `netlify/database/migrations/`.
- Student learning state (such as practice activity, mastery, mistakes, saved words, and attempts) is stored in browser `localStorage`, namespaced by user ID. It does not sync across devices and is not server-side account data.
- MCQ attempt records are file-backed in `data/mcq-attempts/attempts.json`. This is not a shared or durable database store for multi-instance/serverless production.
- Demo profiles and seeded learning values are sample data; new students start with empty progress.

## Important constraints

- Set `SESSION_SECRET` for Netlify Functions; use a value containing at least 32 bytes.
- The local account JSON store and MCQ attempt-file store are intended for a single persistent application instance. Netlify account storage uses Postgres, but MCQ attempts remain file-backed and may not persist reliably across serverless invocations.
- Keep answer-bearing source material and the answer key server-only. Do not put them in `public/` or expose them through `NEXT_PUBLIC_` environment variables.
- Student progress is browser-local, so clearing browser data or switching devices will not preserve it.

## Useful commands

```powershell
npm run dev
npm run lint
npm run build
npm run prepare:mcq-data
npm run validate:mcq-data
```

## Repository map

- `src/app/` — public, authentication, academy, admin, and API routes
- `src/components/` — shared UI and learning/exam components
- `src/lib/` — authentication, session, state, exam, content-review, and domain helpers
- `data/questions/` — prepared, answer-free topic question files
- `data/auth/` and `data/content-review/` — local runtime data
- `scripts/` — question-data preparation and validation
- `docs/` — student-state, MCQ exam, and architecture documentation
