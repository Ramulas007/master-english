# MCQ exam system

## Prepare and validate the question data

Keep the answer-bearing source files local and untracked. The preparation script reads `src/mcq-json/master-english-mcq-full-serial.json` only as a local input and writes answer-free, per-topic question files under `data/questions/`.

```powershell
npm run prepare:mcq-data
npm run validate:mcq-data
```

The prepared data excludes `PIN-0001`, `PIN-0003`, `PIN-0005`, `PIN-0014`, `CORR-0062`, `SPELL-0068`, `IDIOM-0345`, and `CORR-0008`. This yields 11,361 questions across 59 topics. The wrong-answer audit file was not available during preparation, so the printed answer keys remain unverified. Most Pinpoint error questions were not present in the source data.

## Server-only answer key

The exam API reads the key only on the server. Locally it uses the ignored file `src/mcq-json/answer-key-server-full.json`. In a deployment, provide the server-only file path through `MASTER_ENGLISH_ANSWER_KEY_PATH`; never expose that variable with a `NEXT_PUBLIC_` prefix, place the file in `public/`, or add the file to version control.

## Attempt storage and reports

Attempts and their answers are held in server process memory. They survive a page refresh while that process is running, but are lost on a server restart and are not shared across separate server instances. This prototype storage is not suitable for real exams; use a database before production.

Wrong-question reports and focus/visibility events append to JSONL files under `data/mcq-reports/`, which is ignored by Git. Focus and visibility logging is not AI-extension detection.

## Exam screens and responsive wireframes

The MCQ question bank is a separate path within `/exams`. MCQ questions score 1 mark per correct answer with no negative marking; competitive model tests keep their own scoring rules. Academy navigation stays visible on browse, setup, and results routes, and is suppressed only while an attempt is active.

| Screen | Desktop wireframe | Mobile wireframe |
| --- | --- | --- |
| Exam hub `/exams` | Intro and scoring distinction → MCQ bank card → competitive goal cards → model-test list | Intro → MCQ bank card → stacked goal cards → model-test list |
| Topic list `/exams/mcq` | Page title and total → topic search → topic cards in a three-column grid | Title and total → search → single-column topic cards |
| Setup `/exams/mcq/create` | Topic search and bulk actions → selected-topic summary → topic grid → settings and effective-count preview | Same sequence in one column; selected topics stay in a bounded scroll area |
| Active attempt `/exams/mcq/attempt/[attemptId]` | Sticky timer/header → question and options beside an always-visible palette, status legend, and focus notice | Distraction-free header → question and options → collapsible palette with status legend → focus notice |
| Results `/exams/mcq/results/[attemptId]` | Score and topic percentages → collapsed review disclosures → retake/new-exam actions | Score and topic percentages → collapsed, full-width review disclosures → stacked actions |

## Answer exposure

Before submission, the browser receives only one question and its options per question request. The answer key is read only by the server-side submit handler; results and correct answers are returned only after submission.
