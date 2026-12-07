# Master Prompt — Integrate the Master English MCQ JSON and Build the Exam System

Copy everything below the line into your coding agent, in the repo root.
Do not edit this prompt to remove the security rules in Section 2.

---

You are a senior Next.js developer working in this repo.

## 0. Repo and stack

- Repo: `Ramulas007/master-english` — the mock test platform for Zubair's GK / Zubairs Education.
- Stack: Next.js 16 (App Router), React 19, Tailwind CSS 4, package name `english`.
- First inspect the repo before changing anything: `package.json`, `src/app/` (or `app/`), existing pages, components, routing, and any existing `data/` folder. Follow the existing folder and styling conventions. Do not introduce a new framework, a new database, or a new UI library unless you first say why the existing stack cannot do the job.

## 1. The data — read this first, it decides the whole design

### 1.1 What the data is

- The whole Master English book, 11,219 test-ready MCQs, 59 topics, book pp. 1–1232.
- First half (book pp. 1–596): 6,848 questions, 36 topics.
- Second half (book pp. 597–1232): 4,371 questions, 24 topics.
- Every question has exactly 4 options. Every question has one correct answer in the book's printed key — but those keys are **unverified against the book**, so treat them as the book's keys, not as proven-correct answers.

### 1.2 The files to use — and the file NOT to use in the browser

Use ONLY the client-safe per-topic files. There are 60 of them:

- `by-topic-client/` — 36 files, first half, 6,848 questions.
- `by-topic-client-part3-4/` — 24 files, second half, 4,371 questions.

Each question in those files has ONLY these fields:

```json
{ "id": 6, "serial": "NOUN-0001", "topicSerial": 1, "topic": "Noun",
  "question": "The word 'Adjective' is a/an —", "options": ["Pronoun", "Noun", "Verb", "Adjective"] }
```

There is NO `correctAnswer` field in those files. That is deliberate and verified (0 occurrences).

**Do NOT load, import, fetch, or bundle `master-english-mcq-full-serial.json` (11,219 questions with answers), `master-english-mcq-serial-fixed.json`, or `master-english-mcq-part3-4-serial.json` in any client component, page, or public asset.** A student opening DevTools would read every answer. The full serial JSON is the editing / seeding source only.

### 1.3 The answer keys — server only, never commit, never ship

- `answer-key-server.json` — 6,848 entries, first half.
- `answer-key-server-part3-4.json` — 4,371 entries, second half.
- `answer-key-server-full.json` — 11,219 entries, merged.

Each entry is `{ "serial": "NOUN-0001", "correctAnswer": "B", "answerText": "Noun" }`.

Rules, no exceptions:

- Never commit any answer-key file to the repo. Add them to `.gitignore` if they are present locally, and check `git status` before every commit to prove they are not staged.
- Never import an answer-key file from client code, never put it in `public/`, and never return it from an API route.
- Answers are checked **server-side only** (Section 4).

### 1.4 Keys, ids, and serials — get this wrong and exams break

- `serial` is the global unique key. All 11,219 serials are unique across both halves. Use `serial` to identify a question, to record an answer, and to look up the key.
- `id` is NOT a global key. It restarts at 1 in the second half, so the same `id` exists twice. Never use `id` alone as a React key, a database key, or an answer key.
- `topicSerial` restarts at 1 per topic (per serial prefix). Do not assume it is contiguous — there are gaps where questions were removed.
- Serial prefixes show the subject, e.g. `NOUN-0001`, `RFV-1106`, `IDIOM-0001`. One exception: Sentence is split across the halves — `SENT-0001` to `SENT-0052` (first half) and `SENT2-0001` to `SENT2-0070` (second half). Treat `SENT` and `SENT2` as the same topic, "Sentence", when listing topics, but keep their serials unchanged.
- Filenames in the two client-safe folders do not collide. Keep the folder split as it is, or merge the 60 files into one `data/questions/` folder keeping the same filenames.

### 1.5 Known data problems — handle them, do not silently ignore them

1. **Remove these 6 rows before seeding / loading, and log that you removed them:** `PIN-0001`, `PIN-0003`, `PIN-0005`, `PIN-0014`, `CORR-0062`, `SPELL-0068`. They contain OCR bleed-through from neighbouring text and are not test-ready. After removing them the total is **11,213** questions, not 11,219. Your validation script must expect 11,213.
2. **Duplicates:** only 2 true duplicates exist (same stem and same options): `PREP-0278` / `IDIOM-0345` and `APP-PREP-0864` / `CORR-0008`, same answer in each pair. Keep one copy of each, remove the other, and log it. Do not de-duplicate on the question stem alone — stems like "Choose the correct sentence." repeat 136 times with different options, and those are different questions.
3. **105 questions still contain a source list in `[brackets]` inside the stem** (e.g. `[BU 15-16]`). Display the stem as stored for now, but add a `TODO` / follow-up note in the code listing the count, so the stem can be cleaned later without changing serials.
4. **Guessed text:** about 289 Bengali cells in the first half and 195 fixes in the second half are best-guess reconstructions, listed in `guessed-bengali-review.csv` and `master-english-mcq-part3-4-guessed-review.csv`. They are guesses, not book-verified text. Do not present them as verified.
5. **Missing section:** most of Pinpoint error (book pp. 680–716, about 330 questions) was dropped during extraction because its options are underlined sentence parts with no a)/b) markers. Only 14 Pinpoint questions are in the data. Do not invent the missing ones, and do not claim the book is complete in the UI — show the real per-topic counts from the data.
6. **Wrong-answer audit in progress:** a full audit of the merged file for wrong marked answers is running separately. Its output will be `problem-mcqs-full.csv` (serial, problem type, evidence, suggested answer). If that file exists when you build, read it, exclude or flag the rows it marks as confirmed wrong, and list what you excluded in your summary. If it does not exist yet, build against the data as stored and note in your summary that the audit was not yet available — do not claim the keys are verified.

## 2. Security — the exam must not leak answers, and must not hand an AI extension the whole paper

This is a mock test platform. The threat model is a student using an AI extension on the same exam page, and a student reading answers in DevTools. Build against both:

- No answer, answer key, or answer text anywhere in client JavaScript, JSON shipped to the browser, HTML, or network responses before submission. Grep the built client bundle for `correctAnswer` and for `answer-key` — both must return 0 hits.
- Serve **one question at a time** from a server API route (Section 4). Do not send the whole exam, the whole topic, or the next 10 questions to the browser in one response.
- Do not render questions the student has not reached yet in the DOM (no hidden divs with future questions).
- Record answers by `serial` only. The client never knows which option is correct.
- After submission, the results page may show the correct answer for each attempted question — only after that exam attempt is submitted and scored server-side.
- Do not add any feature that copies the whole question paper, exports all questions with answers, or prints the full exam with the key.
- Keep the existing tab-change / focus-loss behaviour of the platform if it already exists. If it does not exist, add a simple, honest version: log focus/blur and visibility-change events server-side with the attempt id, show a visible warning to the student, and do not claim it can detect AI extensions — it cannot, and the one-question-at-a-time design above is the real mitigation. Say this plainly in your summary.

## 3. What to build — the exam system

### 3.1 Pages / flow

1. **Home / topics page** — list all 59 topics with the real question count per topic from the data. Search/filter by topic name. Show the total (11,213 after the removals in 1.5).
2. **Create exam page** — the student (or teacher, if the app already has roles — follow the existing auth/roles, do not invent new roles) picks:
   - One or more topics (multi-select, with per-topic counts shown).
   - Number of questions (offer 10, 20, 25, 50, 100, and "All" for the selected topics; cap at the number available).
   - Time limit in minutes (offer 10, 20, 30, 60, or no limit; default 30). Store the duration with the attempt.
   - Question order: shuffled by default, with an option for topic order.
   - Option order: shuffle the 4 options per question, but keep the mapping to the serial so scoring still works.
   Then start the exam.
3. **Exam page** — one question per screen:
   - Question text, its topic, question number (e.g. "7 of 25"), and the serial in small text (useful for reporting errors — show it, it is not an answer).
   - 4 options as selectable buttons/radio. The student can change an answer before submitting.
   - Previous / Next, a question palette / grid showing answered / unanswered / marked-for-review, and a Mark for Review toggle.
   - Countdown timer, visible at all times. When time runs out, auto-submit what has been answered.
   - A clear Submit button with a confirmation step ("You have answered X of Y, Z marked for review. Submit?").
   - Persist the in-progress attempt in state so a page refresh does not lose answers (use session storage or the server attempt — follow what the app already does, and say which you chose).
4. **Result page** — after server-side scoring:
   - Total score, correct / wrong / unanswered counts, percentage, time taken.
   - Per-topic breakdown (correct / total per topic in that exam).
   - Review list: each question, the student's answer, and the correct answer — only now, after submission. Each review item shows its serial so a wrong key can be reported.
   - A "Report a wrong question" action on each review item (at minimum: records the serial and the student's note — store it server-side or in a file the owner can read; do not just `console.log` it and call it done).
   - A "Retake" action (new shuffle, same settings) and a "New exam" action.

### 3.2 Exam rules (defaults — make them constants at the top of the exam code, not buried in JSX)

- 1 mark per correct answer, 0 for wrong or unanswered, no negative marking — unless the repo already has a marking rule, in which case follow the repo's rule and say so.
- An unanswered question scores 0 and is counted as unanswered, not wrong.
- An exam attempt is created server-side when the exam starts, with a unique attempt id, the list of serials in order, the duration, and the start time. The client only ever receives one question at a time for that attempt.
- Do not let the client submit an answer for a serial that is not in that attempt, or submit the same attempt twice. The server must reject both.

## 4. Server side — how scoring must work

- Add (or reuse, if they exist) App Router API routes, e.g.:
  - `POST /api/exams/start` — body: `{ topics: string[], count: number, durationMinutes: number, shuffleOptions: boolean }`. Returns `{ attemptId, total, durationMinutes }`. No questions in the response.
  - `GET /api/exams/[attemptId]/question?index=n` — returns one question only: `{ serial, topic, question, options: string[4], index, total }`. No answer.
  - `POST /api/exams/[attemptId]/answer` — body: `{ serial, selectedIndex: number }`. Stores the answer server-side. Returns `{ ok: true }` only.
  - `POST /api/exams/[attemptId]/submit` — scores server-side by looking up each serial in the answer key (kept on the server, never imported by client code), and returns `{ score, correct, wrong, unanswered, total, perTopic: {...}, results: [{ serial, selectedIndex, correctIndex, correctAnswer, answerText }] }`. Only this response contains correct answers, and only after submission.
- For this first version, storing attempts and the answer key on the server filesystem / in memory is acceptable — but say so in your summary, and add a `TODO` comment at the top of the scoring route: "Replace with a database before real exams: answers must be checked server-side from the DB, and attempts must persist across restarts." Do not add a database in this task unless the repo already has one configured — if it does, use it.
- Validate every request server-side: attempt exists, serial belongs to that attempt, index is in range, selectedIndex is 0–3, attempt not already submitted.

## 5. Data loading and validation — do this before building the UI

1. Copy the 60 client-safe files into the repo under `data/questions/` (or the repo's existing data folder if it has one — check first). Do NOT copy any answer-key file or any full serial JSON into the repo.
2. Add a validation script, e.g. `scripts/validate-questions.mjs`, that loads all 60 files and checks:
   - Total questions = **11,213** after the removals in 1.5 (11,219 before removals).
   - Every question has `serial, topic, question, options` and exactly 4 non-empty, distinct options.
   - All serials unique; `id` is not used as a key.
   - 0 occurrences of `correctAnswer` in `data/questions/`.
   - Per-topic counts add up to the total.
   Run it, fix what it flags, and paste its output in your summary.
3. Add a small loader module that reads a topic file on demand (one topic at a time), never all 60 files at once on the client.

## 6. Definition of done — all of these must be true before you report back

- [ ] `npm run build` passes (or the repo's existing build command — use that, and say which).
- [ ] Validation script passes: 11,213 questions, 59 topics, unique serials, 0 `correctAnswer` in the client data.
- [ ] A student can create an exam, answer questions one at a time, mark for review, submit, and see a scored result with per-topic breakdown and post-submission review.
- [ ] Timer counts down and auto-submits at zero.
- [ ] Grep of the built client output / `data/questions/` for `correctAnswer` returns 0 hits, and no answer-key file is in the repo (`git status` clean of them).
- [ ] No answer is visible in the browser Network tab or page source before submission — verify this yourself with the dev server running and say how you checked.
- [ ] The 6 rows in 1.5 are removed and logged; the 2 duplicates are de-duplicated and logged.
- [ ] Existing pages / features still work (run the repo's existing checks if any, and say what you ran).

## 7. What to report back when you are done

A short summary, in this order:

1. What you built, file by file (new files, changed files).
2. Validation output (total questions, topics, serial check, `correctAnswer` grep result).
3. The removals / de-duplications you made, with serials.
4. How you verified no answers leak before submission.
5. What you did NOT do (e.g. database, auth, AI-extension detection beyond focus logging, the missing Pinpoint questions) and what the next step should be.
6. Anything in this prompt that did not match the repo as you found it, and what you did instead.

Do not claim the answer keys are verified. Do not claim the exam is cheat-proof. Do not ship the answer keys.
