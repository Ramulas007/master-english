After your clarification, I would architect it as a general-purpose English exam-preparation platform, with the book treated as an internal content source, not as the public product.

1. Overall architecture

STUDENTS
                            │
                            ▼
                 ┌─────────────────────┐
                 │     Cloudflare      │
                 │ CDN + DNS + Cache   │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │   Web Application   │
                 │    Next.js / React  │
                 └──────────┬──────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
          Static         Dynamic        Search
          Content        API            /Recommendation
              │             │             │
              │             ▼             │
              │      ┌──────────────┐     │
              │      │ Azure        │     │
              │      │ Functions    │     │
              │      └──────┬───────┘     │
              │             │             │
              │             ▼             │
              │      ┌──────────────┐     │
              │      │ PostgreSQL   │     │
              │      └──────────────┘     │
              │                           │
              └────────────┬──────────────┘
                           ▼
                    STUDENT EXPERIENCE


---

2. The most important separation

There are actually two systems.

A. Public Learning Platform

What students see:

English Preparation
│
├── Home
├── Learn
├── Grammar
├── Vocabulary
├── Practice
├── Admission Preparation
├── Job Exam Preparation
├── Previous Questions
├── Mock Tests
├── Daily Challenge
└── My Progress

There should be no dependency on the book's chapter structure in the student-facing UX.


---

B. Private Content Engine

What your team uses:

Source Materials
      │
      ├── Master English
      ├── Previous Exam Questions
      ├── Other Books
      └── Other Licensed Resources
             │
             ▼
       Extraction / OCR
             │
             ▼
       Content Processing
             │
             ▼
        Human Review
             │
             ▼
       Structured Content
             │
             ▼
      Production Content

This separation is fundamental.


---

3. Content architecture

Don't store the book as one giant document.

Convert it into atomic educational objects.

CONTENT
                       │
       ┌───────────────┼────────────────┐
       ▼               ▼                ▼
    Concepts         Lessons         Questions
       │               │                │
       ▼               ▼                ▼
    Rules           Examples          Answers
    Examples        Exercises         Explanations
    Patterns        Activities        Hints
       │                                │
       └───────────────┬────────────────┘
                       ▼
                  Vocabulary
                       │
                       ▼
                    Topics
                       │
                       ▼
                Exam Categories

For example:

Topic
 └── Subject-Verb Agreement
       │
       ├── Rule
       ├── Examples
       ├── Common mistakes
       ├── Practice questions
       ├── Admission questions
       └── Job-exam questions


---

4. The knowledge layer

This is the core of the entire platform.

Instead of:

Book → Chapter 1 → Chapter 2 → Chapter 3

we build:

ENGLISH KNOWLEDGE
                         │
        ┌────────────────┼────────────────┐
        │                │                │
     Grammar         Vocabulary       Sentence
        │                │                │
   ┌────┼────┐      ┌────┼────┐      ┌────┼────┐
   │    │    │      │    │    │      │    │    │
 Tense Voice Prep  Syn Ant Idiom   Correction

Every piece of content is tagged.

For example:

Question #18291

Topic:
    Preposition

Subtopic:
    Fixed Preposition

Difficulty:
    Medium

Exam:
    Admission
    Job

Skills:
    Grammar

Related concepts:
    Preposition
    Adjective + Preposition

Source:
    Internal reference

This allows the same question to appear in multiple learning paths.


---

5. Student application architecture

The student side should have roughly this structure:

HOME
 │
 ├── Continue Learning
 ├── Recommended Practice
 ├── Weak Topics
 ├── Daily Challenge
 └── Recent Tests


LEARN
 │
 ├── Grammar
 ├── Vocabulary
 ├── Sentence
 ├── Reading
 └── Writing


PRACTICE
 │
 ├── Topic Practice
 ├── Mixed Practice
 ├── Weak Topics
 ├── Practice My Mistakes
 └── Timed Practice


EXAMS
 │
 ├── Admission
 ├── Job
 ├── Bank
 ├── Govt.
 └── Mock Tests


PROGRESS
 │
 ├── Overall Mastery
 ├── Topic Mastery
 ├── Mistakes
 ├── History
 └── Statistics


---

6. Dynamic vs static data

This is extremely important for your expected launch traffic.

Static

These don't need a database request every time:

Lessons
Grammar rules
Examples
Questions
Answers
Explanations
Vocabulary
Images
Audio

Put them behind the CDN.

Dynamic

These belong in the database:

Users
Login
Progress
Attempts
Scores
Mistakes
Bookmarks
Saved vocabulary
Streaks
XP
Test history

So if 50,000 people read the same grammar lesson:

50,000 students
       │
       ▼
    CDN CACHE
       │
       ▼
Same content

You aren't running 50,000 database queries to retrieve the same lesson.


---

7. Launch traffic architecture

For your expected massive first-month traffic, I'd use:

INTERNET
                        │
                        ▼
                 ┌────────────┐
                 │ Cloudflare │
                 └─────┬──────┘
                       │
              ┌────────┴────────┐
              │                 │
              ▼                 ▼
        STATIC REQUESTS     DYNAMIC REQUESTS
              │                 │
              ▼                 ▼
          CDN CACHE       Azure Functions
                                │
                                ▼
                           PostgreSQL

The majority of your traffic should ideally stop at the CDN.

Azure doesn't need to serve every page and every question.


---

8. Azure's role

Since you already have $100 Azure credit, I'd use Azure primarily for scalable backend workloads.

Azure Functions

Login
Progress
Quiz submission
Test submission
Bookmarks
Mistakes
User statistics
Recommendations

Functions scale according to demand instead of requiring a large server running continuously.

Your $100 credit becomes a launch-period buffer.


---

9. Database architecture

I'd keep the database relatively simple initially.

Core tables:

users
profiles

topics
subtopics
concepts

lessons
lesson_sections

questions
question_options
question_explanations

vocabulary

exams
exam_questions

attempts
answers

student_progress
topic_mastery
mistakes
bookmarks
saved_words

achievements
streaks

And importantly, content provenance:

content_sources
content_source_references

For example:

question_id: 18291
source_id: ...
source_location: ...
review_status: approved

That information can remain private.


---

10. Private content pipeline

I'd build this separately from the website.

SOURCE
               │
               ▼
       ┌────────────────┐
       │ Extraction/OCR │
       └───────┬────────┘
               ▼
        Raw Content
               │
               ▼
       AI-assisted processing
               │
               ▼
       ┌────────────────┐
       │ Human Review   │
       └───────┬────────┘
               ▼
       Structured Content
               │
               ▼
       ┌────────────────┐
       │ Content CMS    │
       └───────┬────────┘
               ▼
        Production DB/CDN

AI can help your team extract:

concepts

rules

examples

vocabulary

question candidates

explanations

tags

difficulty levels


But human review should approve educational content before publication.


---

11. Content Management System

Your admin panel becomes very important.

ADMIN
│
├── Dashboard
│
├── Sources
│
├── Topics
│
├── Lessons
│
├── Questions
│
├── Vocabulary
│
├── Exams
│
├── Review Queue
│
├── Students
│
└── Analytics

Your content team can update a question without touching the website's source code.


---

12. Personalization layer

This is where the platform eventually becomes much more than a digital book.

Suppose:

Student A

Tense             85%
Preposition       42%
Voice             76%
Narration         91%
Vocabulary        53%

The system can say:

> Recommended: Preposition — Fixed Prepositions



Then generate:

10 easy questions
        ↓
10 medium questions
        ↓
5 difficult questions
        ↓
Mastery evaluation

The student experience becomes:

Learn → Practice → Analyze → Recommend → Practice again.


---

13. AI should be a separate layer

Don't make the entire platform dependent on AI.

PLATFORM
                    │
       ┌────────────┴────────────┐
       │                         │
 Normal Learning              AI Layer
       │                         │
       │                  ┌──────┼──────┐
       │                  │      │      │
       │               Tutor  Explain  Generate
       │
       ▼
     Core Product

The platform must remain fully functional if AI is switched off.

Later AI can provide:

"Explain this simply"

"Give me another example"

"Give me a hint"

"Quiz me"

"Why is my answer wrong?"

personalized practice

writing feedback


And we'd put usage limits around AI so your launch budget isn't unexpectedly consumed.


---

14. Recommended technology stack

For the first version:

Layer	Technology

Frontend	Next.js / React
UI	Tailwind CSS
CDN/DNS	Cloudflare
Backend	Azure Functions
Database	PostgreSQL
Authentication	Supabase Auth or Azure-compatible auth
Static storage	Cloudflare R2 / Azure Blob
Source control	GitHub
Content CMS	Custom admin panel
Analytics	Lightweight analytics
AI	Optional API layer
Monitoring	Azure + Cloudflare monitoring


I would avoid Kubernetes, microservices, Redis, dedicated servers, and other complexity at this stage.


---

15. Final architecture

Putting everything together:

┌──────────────────┐
                         │     STUDENTS     │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │    CLOUDFLARE    │
                         │ DNS + CDN + WAF  │
                         └────────┬─────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
             STATIC CONTENT                DYNAMIC API
                    │                           │
             ┌──────▼──────┐             ┌─────▼──────┐
             │ Lessons     │             │   Azure    │
             │ Questions   │             │ Functions  │
             │ Vocabulary  │             └─────┬──────┘
             │ Images      │                   │
             │ Audio       │                   ▼
             └─────────────┘             ┌────────────┐
                                          │ PostgreSQL │
                                          └─────┬──────┘
                                                │
                              ┌─────────────────┼────────────────┐
                              ▼                 ▼                ▼
                           Progress          Attempts        Personalization
                              │                 │                │
                              └─────────────────┼────────────────┘
                                                ▼
                                          STUDENT PROFILE


       PRIVATE CONTENT PIPELINE
       ─────────────────────────

       Master English + Other Sources
                    │
                    ▼
              Extraction/OCR
                    │
                    ▼
             Content Processing
                    │
                    ▼
               Human Review
                    │
                    ▼
               Content CMS
                    │
                    ▼
             Structured Database
                    │
                    ▼
             Public Content Layer

The central principle

The book is the raw material. The knowledge base is the engine. The exam-preparation website is the product.

This architecture also means that if the book never changes for 10 years, that's perfectly fine. Your content layer can remain almost completely static, while the student/data layer scales independently with your users.

One caveat: before extracting and republishing book-derived material, make sure you have the necessary rights or structure the content as original/licensed material. Keeping the source hidden doesn't eliminate copyright obligations.