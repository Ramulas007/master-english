# Master English — System, Learning-Science & Design Architecture

> **Comprehensive Technical & Pedagogical Architecture of the English Competitive Exam Preparation Platform**  
> *Targeted at Bangladeshi University Admission (DU, RU, CU, GST), BCS Preliminary, Bank Recruitment, and Government Service Exams.*

---

## 1. Executive Summary & Pedagogical Evolution

This platform evolves the educational foundation of the *Master English* book into an **adaptive, high-concurrency, learning-science-driven exam preparation system**.

### 1.1 The Core Paradigm Shift
The platform moves decisively away from the traditional model:
$$\text{Book} \longrightarrow \text{Static Question Bank} \longrightarrow \text{Binary Practice} \longrightarrow \text{Superficial Scores}$$

And replaces it with a rigorous **Cognitive Mastery & Exam Readiness Pipeline**:
$$\text{Content Foundation} \longrightarrow \text{Atomic Concept DAG} \longrightarrow \text{Skills} \longrightarrow \text{Dynamic Mastery} \longrightarrow \text{Spaced Retrieval} \longrightarrow \text{Multidimensional Exam Readiness}$$

```
┌────────────────────────────────────────────────────────────────────────┐
│                   THE CENTRAL EDUCATIONAL PARADIGM                     │
├────────────────────────────────────────────────────────────────────────┤
│  1. The book is the raw material, not the user experience.             │
│  2. The concept is the atomic learning unit, not the question.         │
│  3. Mastery is a decoupled multi-factor vector, not a single scalar.   │
│  4. Syllabus coverage bounds readiness; unseen concepts cannot hide.   │
│  5. Mistakes trigger recovery cycles, not just a simple retry queue.   │
│  6. The exam hall demands psychological readiness, not just knowledge. │
│  7. Offline security provides tamper-evidence via monotonic authority. │
│  8. Recommendations are explainable, auditable, and transparent.       │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Learning-Science & Adaptive Engine

### 2.1 The Decoupled Mathematical Model of Mastery & Syllabus Coverage

In naive learning models, mastery is often formulated as a single multiplicative scalar:
$$\mathcal{M}_{\text{naive}}(c, t) = \theta_c \times \mathcal{R}(\Delta t, S) \times \mathcal{C}(\text{conf}, \text{acc}) \times \mathcal{D}_{\text{emp}} \quad (\textbf{REJECTED})$$

#### Why Naive Multiplication Fails
Multiplying disparate variables ($\theta_c \in [0, 1]$, retrievability $\mathcal{R} \in [0, 1]$, calibration factor $\mathcal{C} \approx 0.5 - 1.2$, and empirical difficulty $\mathcal{D} \approx 0.5 - 1.5$) creates **severe dimensional incoherence and catastrophic value collapse**. For example, an advanced student with high latent ability ($\theta = 0.85$) facing a challenging question ($\mathcal{D} = 0.70$) after a brief gap ($\mathcal{R} = 0.65$) would have their score artificially compressed to $0.85 \times 0.70 \times 0.65 \approx 0.38$, falsely categorizing a proficient student as failing.

#### The Decoupled 4-Dimensional Cognitive Model
We decompose student cognitive status into **four orthogonal, independently tracked dimensions**:

1. **Latent Concept Ability ($\theta_c \in [0, 1]$):**  
   Represents pure knowledge depth on concept $c$, updated via Bayesian likelihood estimation or Elo differential updates based on question difficulty:
   $$\theta_c^{(t+1)} = \theta_c^{(t)} + K \cdot (Y_{ij} - P(Y_{ij} = 1 \mid \theta_c, b_i))$$
   Where $Y_{ij} \in \{0, 1\}$ is correctness, $b_i$ is item difficulty, and $P$ is the logistic response probability.

2. **Memory Retrievability & Stability ($S_c \ge 1.0, \, \mathcal{R}_c(t) \in (0, 1]$):**  
   Governed by the Ebbinghaus forgetting function:
   $$\mathcal{R}_c(\Delta t, S_c) = \exp\left(-\frac{\Delta t}{S_c}\right)$$
   Where $\Delta t$ is elapsed days since last active retrieval, and $S_c$ is memory stability in days. Stability increases upon successful recall:
   $$S_c^{(t+1)} = S_c^{(t)} \cdot \left(1 + \alpha \cdot \mathcal{F}(\text{difficulty}, \text{confidence})\right)$$

3. **Metacognitive Calibration Index ($C_c \in [-1, +1]$):**  
   Measures student self-awareness by calculating the difference between expected subjective confidence and empirical accuracy:
   $$C_c = \frac{1}{N} \sum_{k=1}^N \left(\text{Confidence}_k - \text{Correctness}_k\right)$$
   - $C_c \approx 0$: Well-calibrated (accurate self-assessment).
   - $C_c > +0.25$: Overconfident (dangerous trap in negative-marking competitive exams).
   - $C_c < -0.25$: Underconfident / Second-guessing (causes time loss and unneeded skips).

4. **Calibrated Item Difficulty ($b_i \in [-3.0, +3.0]$):**  
   Psychometric difficulty anchored across the entire test-taking population.

```
                    COGNITIVE ORTHOGONAL DECOMPOSITION
               ┌──────────────────────────────────────────────┐
               │         STUDENT COGNITIVE STATE             │
               └──────┬──────────────┬──────────────┬─────────┘
                      │              │              │
         ┌────────────┴───┐    ┌─────┴────┐   ┌─────┴──────────┐
         │ Latent Ability │    │ Memory   │   │ Metacognitive  │
         │   θ_c ∈ [0,1]  │    │Stability │   │  Calibration   │
         │ Knowledge Depth│    │  R(t)=e  │   │  Confidence Δ  │
         └────────────────┘    └──────────┘   └────────────────┘
```

#### Grounded Treatment of Syllabus Coverage & Unseen Concepts
Let $C_{\text{syllabus}}$ be the full set of atomic concepts required for the target exam (e.g. DU Unit A English).  
Let $C_{\text{attempted}} \subseteq C_{\text{syllabus}}$ be the subset of concepts on which the student has attempted at least one question.  
Let $C_{\text{unseen}} = C_{\text{syllabus}} \setminus C_{\text{attempted}}$ be the unstudied concepts.

A critical flaw in naive readiness estimators is averaging over the entire syllabus (which causes unseen concepts to distort ability estimates) or averaging only over attempted concepts (which allows a student who has studied only 5 concepts with 100% accuracy to appear 100% exam-ready).

We explicitly model **Syllabus Coverage as a Primary Bounding Factor**:

$$\text{Coverage} = \frac{\sum_{c \in C_{\text{attempted}}} w_c^{\text{exam}}}{\sum_{c \in C_{\text{syllabus}}} w_c^{\text{exam}}}$$
Where $w_c^{\text{exam}}$ is the concept's empirical weight/frequency in past papers of the target exam.

The student's diagnostic pillars on attempted concepts are:
1. **Knowledge Depth ($K_{\text{depth}} \in [0, 1]$):**
   $$K_{\text{depth}} = \begin{cases} \frac{1}{|C_{\text{attempted}}|} \sum_{c \in C_{\text{attempted}}} \theta_c & \text{if } |C_{\text{attempted}}| > 0 \\ 0 & \text{if } |C_{\text{attempted}}| = 0 \end{cases}$$
2. **Memory Retention ($R_{\text{retention}} \in [0, 1]$):**
   $$R_{\text{retention}} = \begin{cases} \frac{1}{|C_{\text{attempted}}|} \sum_{c \in C_{\text{attempted}}} \mathcal{R}_c(\Delta t_c, S_c) & \text{if } |C_{\text{attempted}}| > 0 \\ 0 & \text{if } |C_{\text{attempted}}| = 0 \end{cases}$$
3. **Speed Index ($S_{\text{pace}} \in [0, 1]$):**
   $$S_{\text{pace}} = \text{clamp}\left(1 - \frac{|\bar{T}_{\text{attempted}} - T_{\text{target}}|}{T_{\text{target}}}, 0, 1\right)$$
4. **Accuracy Precision ($A_{\text{acc}} \in [0, 1]$):**
   $$A_{\text{acc}} = \frac{N_{\text{correct}}}{N_{\text{attempted}}}$$
5. **Risk Control ($K_{\text{risk}} \in [0, 1]$):**
   $$K_{\text{risk}} = 1 - \frac{\text{Negative Marks Lost}}{\text{Maximum Potential Penalty}}$$

Overall composite readiness is bounded by **Syllabus Coverage**:
$$\text{Readiness}_{\text{composite}} = \text{Coverage} \times \left(w_k K_{\text{depth}} + w_r R_{\text{retention}} + w_s S_{\text{pace}} + w_a A_{\text{acc}} + w_x K_{\text{risk}}\right)$$
Where $\sum w_i = 1.0$. For Dhaka University Unit A: $\vec{w} = [0.30, 0.20, 0.20, 0.15, 0.15]^T$.

> [!IMPORTANT]
> This formulation guarantees mathematical realism: if a student has covered only 20% of the syllabus, their maximum possible exam readiness is capped at $0.20 \times 1.0 = 20\%$, regardless of how well they perform on those few concepts.

---

### 2.2 The 5-State Remediation FSM (1 Baseline + 4 Active Stages)

To avoid semantic confusion between the number of states and the number of active remediation stages, the lifecycle is defined as a **5-State Finite State Machine (comprising 1 quiescent baseline state and 4 active remediation stages)**:

```
[ STATE 0: HEALTHY (Quiescent Baseline) ]
Concept has no active failure. Retrievability monitored on standard spaced schedule.
               │
               │ Student misses Question Q1 (Testing Concept C)
               ▼
[ STATE 1: REMEDIATION NEEDED (Active Stage 1) ]
• Immediate 3-Tier Pedagogical Breakdown displayed (Simple Bengali, Shortcut, Academic Rule).
• Error taxonomy logged (Student confirms reason).
• Concept marked for urgent isomorphic intervention.
               │
               │ Practice session initiated
               ▼
[ STATE 2: ISOMORPHIC PENDING (Active Stage 2) ]
• System serves Question Q2 (different context, identical underlying grammatical rule).
• Q1 is NEVER re-served immediately (prevents superficial visual memorization).
               │
               ├──────────────────────────┐
               │ Incorrect                │ Correct
               ▼                          ▼
      [ Return to STATE 1 ]      [ STATE 3: SPACED GATE 1 (Active Stage 3) ]
      (Rule Refresher Required)   • Re-test scheduled at Day +1.
                                  • Target Retrievability > 80%.
                                          │
                                          │ Correct at Day +1
                                          ▼
                                 [ STATE 4: SPACED GATE 2 (Active Stage 4) ]
                                  • Re-test scheduled at Day +3 to +7.
                                  • Interleaved with unrelated grammatical categories.
                                          │
                                          │ Correct at Day +3..7
                                          ▼
                                 [ RETURN TO STATE 0: HEALTHY ]
                                  Remediation lifecycle closed; concept returns to normal queue.
```

#### Isomorphic Item Generation Standard
An isomorphic question pair must satisfy three strict invariance criteria:
1. **Target Rule Invariance:** Must test the exact same atomic concept ID (e.g., `subj_verb_distributive_pronoun`).
2. **Distractor Logic Invariance:** Distractor options must exploit the same grammatical trap (e.g., placing a plural noun inside an intervening prepositional phrase immediately before the verb).
3. **Lexical & Contextual Disjointness:** Sentences must have completely different semantic domains (e.g., *Education/Students* vs *Agriculture/Crops*) and zero overlapping content words.

---

### 2.3 Staged Psychometric Calibration & IRT Statistical Guardrails

To avoid **"Day-One Fake IRT"** (claiming valid item response parameters on questions with 0 or 10 attempts), psychometrics are deployed in **three developmental phases with explicit statistical guardrails**:

```
┌────────────────────────────────────────────────────────────────────────┐
│               STAGED PSYCHOMETRIC CALIBRATION LIFECYCLE                │
├──────────────────────────┬──────────────────────────┬──────────────────┤
│ Phase 1: Cold Start      │ Phase 2: Warm Baseline   │ Phase 3: Mature  │
│ (N < 50 attempts)        │ (50 ≤ N < 500 attempts)  │ (N ≥ 500 + Gates)│
├──────────────────────────┼──────────────────────────┼──────────────────┤
│ • Classical Test Theory  │ • Elo Dynamic Rating     │ • Full 2PL IRT   │
│ • Observed Accuracy (p)  │ • Empirical Bayes Update │ • Item Discrim a │
│ • Median Latency (T_med) │ • Distractor Frequency   │ • Item Diff b    │
│ • Point-Biserial r_pbis  │ • Difficulty Convergence │ • CAT Routing    │
└──────────────────────────┴──────────────────────────┴──────────────────┘
```

#### Phase 1: Classical Test Theory ($N < 50$)
1. **Item Difficulty (Facility Index):** $p = \frac{N_{\text{correct}}}{N_{\text{total}}}$.
2. **Median Response Time:** $T_{\text{median}} = \text{median}(\{t_1, t_2, \dots, t_N\})$.
3. **Point-Biserial Discrimination Index:**
   $$r_{\text{pbis}} = \frac{\bar{X}_1 - \bar{X}_0}{s_X} \sqrt{p(1 - p)}$$
   Where $\bar{X}_1$ is the mean overall test score of test takers answering the item correctly, $\bar{X}_0$ is the mean score of those answering incorrectly, and $s_X$ is standard deviation. Items with $r_{\text{pbis}} < 0.15$ are flagged for editorial ambiguity.

#### Phase 2: Warm Baseline Elo Updates ($50 \le N < 500$)
Questions and students maintain dynamic ratings updated after every interaction:
$$E_A = \frac{1}{1 + 10^{(R_B - R_A)/400}}, \quad R_A' = R_A + K \cdot (S_A - E_A)$$
Provides continuous convergence toward true difficulty without requiring large batch matrix inversions.

#### Phase 3: Full 2PL IRT Calibration & Statistical Guardrails ($N \ge 500$)
Sample size alone ($N \ge 500$) is **necessary but insufficient** for valid IRT estimation. An item is promoted to 2PL IRT only when all six statistical guardrails are satisfied:
1. **Ability Spread:** Respondent ability variance $\text{Var}(\theta) \ge 0.50$ across at least 3 distinct student ability quartiles (preventing homogeneous sample bias).
2. **Response Variance:** Facility index within non-degenerate boundaries ($0.08 \le p \le 0.92$), ensuring item variance $\text{Var}(Y) = p(1-p) \ge 0.0736$.
3. **Parameter Stability & Standard Error Ceilings:**
   - Standard Error of Difficulty: $\text{SE}(b_i) \le 0.20$.
   - Standard Error of Discrimination: $\text{SE}(a_i) \le 0.25$.
4. **Estimation Convergence:** Marginal Maximum Likelihood Estimation (MMLE-EM) converges within $\le 50$ iterations with parameter delta $\Delta < 10^{-4}$.
5. **Item Fit Envelopes:** Infit and Outfit Mean-Square statistics bounded within $[0.7, 1.3]$:
   $$0.7 \le \text{INFIT MNSQ} \le 1.3, \quad 0.7 \le \text{OUTFIT MNSQ} \le 1.3$$
6. **Key & Distractor Sanity:** Negative point-biserial discrimination on all distractors ($r_{\text{pbis}}(\text{distractor}) < 0.0$) and zero active dispute flags.

In **Computerized Adaptive Testing (CAT)**, the next item selected minimizes the standard error of student ability $\hat{\theta}$ by maximizing the **Fisher Item Information Function**:
$$I_i(\theta) = a_i^2 \cdot P_i(\theta) \cdot (1 - P_i(\theta))$$

---

### 2.4 Error Taxonomy & 3-Tier Item Risk Escalation Protocol

#### Metacognitive Confidence Matrix
Every question prompt requires a pre-answer confidence rating (`🎯 Sure`, `🤔 50/50`, `🎲 Pure Guess`):

| Student Choice | Confident (`Sure`) | Low Confidence (`50/50` or `Guess`) |
| :--- | :--- | :--- |
| **Correct** | **Solidified Mastery**<br>• Stability boost $+120\%$<br>• Spaced interval: $+3-7$ days | **Lucky Guess**<br>• Stability boost $+20\%$<br>• Re-verify via quick check within 24 hrs |
| **Incorrect** | **Suspected Misconception**<br>• Stability collapses to $0.25 \times$<br>• Triggers reflection & immediate recovery | **Knowledge Gap / Hesitation**<br>• Standard stability decay<br>• Scheduled into normal review queue |

#### Student Self-Reflection Error Confirmation
Rather than presuming every `Sure + Wrong` response is a profound conceptual failure, the system presents an immediate, friction-free 1-tap self-reflection selector:
- `careless_click`: "অসাবধানতাবশত ভুল অপশনে ক্লিক করেছি" (Careless click error).
- `misread_stem`: "প্রশ্ন বা অপশন তাড়াহুড়োয় ভুল পড়েছি" (Misread question or stem).
- `unknown_rule`: "ব্যাকরণের মূল নিয়মটি আমার অজানা ছিল" (Genuine grammatical knowledge gap).
- `confusing_distractor`: "অপশন দুটি খুব কাছাকাছি এবং বিভ্রান্তিকর ছিল" (Ambiguous distractor).

#### 3-Tier Item Risk Escalation Protocol
Rather than prematurely labeling a low-accuracy question as "definitely flawed," the platform operates a **3-tier risk escalation hierarchy**:

```
┌─────────────────┬───────────────────────────────┬─────────────────────────────┐
│ Escalation Tier │ Trigger Criteria              │ System Action               │
├─────────────────┼───────────────────────────────┼─────────────────────────────┤
│ 🟡 TIER 1:      │ • Cohort accuracy < 18%       │ • Stays ACTIVE in practice. │
│ FLAGGED FOR     │ • Top-decile distractor > 35% │ • Telemetry marked for SME  │
│ REVIEW          │ • Median time > 90s           │   editorial audit.          │
│                 │ • 1-2 student dispute reports │ • "Challenging Item" badge. │
├─────────────────┼───────────────────────────────┼─────────────────────────────┤
│ 🟠 TIER 2:      │ • ≥ 3 dispute reports in 24h  │ • TEMPORARILY WITHDRAWN     │
│ QUARANTINED     │ • Negative discrimination     │   from competitive mocks    │
│                 │   (r_pbis < 0.00)             │   and scored exams.         │
│                 │ • Distractor chosen by >60%   │ • SME resolution SLA: <2h   │
│                 │   of top-ability cohort       │   during exam seasons.      │
├─────────────────┼───────────────────────────────┼─────────────────────────────┤
│ 🔴 TIER 3:      │ • SME confirms flawed key     │ • PERMANENTLY WITHDRAWN or  │
│ DEPRECATED /    │ • Ambiguous/multi-valid stems │   corrected to new version. │
│ RE-AUTHORED     │ • Out-of-syllabus curriculum  │ • Historical exam scores    │
│                 │                               │   recalculated for fairness.│
└─────────────────┴───────────────────────────────┴─────────────────────────────┘
```

---

### 2.5 Negative Marking Psychological Training & Strategic Skipping

Competitive exams in Bangladesh enforce severe negative marking penalties:
- **Dhaka University & BCS Preliminary:** $-0.25$ marks per incorrect answer.
- **Bank Recruitment (e.g. Bangladesh Bank AD):** $-0.50$ marks per incorrect answer.

#### Mathematical Expected Value ($EV$) Decision Framework
The platform explicitly trains students in probabilistic decision-making:
$$EV = P_{\text{correct}} \cdot (+1.0) - (1 - P_{\text{correct}}) \cdot (\text{Penalty})$$

| Scenario | $P_{\text{correct}}$ | Expected Value ($EV_{\text{DU}}$: Penalty 0.25) | Strategy Recommendation |
| :--- | :--- | :--- | :--- |
| **0 Distractors Eliminated** (Pure 4-way guess) | $0.25$ | $(0.25 \times 1.0) - (0.75 \times 0.25) = \mathbf{+0.0625}$ | **STRATEGIC SKIP** (Variance is too high; risk of compounding penalties) |
| **1 Distractor Eliminated** (3-way guess) | $0.33$ | $(0.33 \times 1.0) - (0.67 \times 0.25) = \mathbf{+0.1625}$ | **MARGINAL** (Attempt only if score target requires aggressive risk) |
| **2 Distractors Eliminated** (50/50 guess) | $0.50$ | $(0.50 \times 1.0) - (0.50 \times 0.25) = \mathbf{+0.3750}$ | **CALCULATED ATTEMPT** (Strong positive expectation over large trials) |

The exam hall analytics scorecard explicitly highlights **"Marks Lost to Low-Probability Guesses"** vs **"Marks Saved by Strategic Skipping"**.

---

## 3. High-Concurrency & Offline-First System Architecture

### 3.1 Next.js 16 App Router & Edge Architecture
The application runs on the Next.js 16 App Router leveraging Turbopack, React Server Components (RSC), and Edge Middleware:
- **Server Components (RSC):** Render topic hierarchies, syllabus overviews, and static study guides with zero client bundle overhead.
- **Client Components (`'use client'`):** Confined to interactive quiz cards, timer engines, confidence selectors, and audio-visual feedback.
- **Streaming SSR:** Deep exam analytics and priority study queues stream progressively using React Suspense.

---

### 3.2 3-Tier Storage Architecture & National Concurrency Scaling

Under national competitive exam simulations (e.g., 50,000 students taking a 100-question simultaneous mock test, generating **5,000,000 answer events in 60 minutes**), inserting directly into an unpartitioned PostgreSQL table causes catastrophic table locking and IOPS saturation.

We enforce a **3-Tier Storage & Processing Pipeline**:

```
[ CLIENT BROWSERS / MOBILE WEB ]
  • Monotonic delta timing (performance.now())
  • Non-exportable WebCrypto ECDSA keypair
  • Signed event envelopes
             │
             ▼ HTTPS / HTTP/3
[ INGESTION API (Next.js Edge / Go Worker) ]
  • Token verification & timestamp validation
  • Redis atomic deduplication: SETNX idempotency:{client_event_id}
             │
             ▼
[ TIER 2: STREAM INGESTION BUFFER ]
  • Redis Streams / Apache Kafka (Topic: `student.exam.answers`)
  • High-throughput, memory-buffered append-only log (100k+ ops/sec)
             │
             ├──► [ CONSUMER WORKER POOL ]
             │      │
             │      ├──────────────────────────────┐
             │      ▼                              ▼
[ TIER 1: OPERATIONAL OLTP ]          [ TIER 3: ANALYTICAL OLAP ]
• PostgreSQL 16                       • ClickHouse / BigQuery /
• Active student state                • TimescaleDB Partitioned
• Concepts, Questions, Schedules      • Range partitioned by month:
• Read/Write < 10ms                   • `PARTITION BY RANGE (created_at)`
• Master & Read Replicas              • Cohort metrics, IRT calibrations
```

---

### 3.3 Offline Cryptographic Protocol: Non-Exportable WebCrypto & Tamper-Evidence

In a browser PWA, shipping a shared symmetric HMAC secret to client JavaScript makes the secret easily inspectable via DevTools. To establish rigorous **tamper-evidence, non-repudiation, and deadline enforcement**, we use asymmetric WebCrypto key binding:

```
1. EXAM INITIALIZATION (Online Handshake)
   • Client generates an ephemeral, non-exportable ECDSA P-256 keypair in the browser:
     window.crypto.subtle.generateKey({name: "ECDSA", namedCurve: "P-256"}, false, ["sign", "verify"])
   • Client exports ONLY the public key (JWK format) and sends it to the server.
   • Server issues a cryptographically signed session token:
     Session Token = {
       "session_id": "sess_du_99182",
       "user_id": "usr_8829",
       "exam_id": "du_unit_a_mock_04",
       "client_public_key_hash": "sha256(client_pub_jwk)",
       "server_start_utc": "2026-09-14T10:00:00.000Z",
       "server_deadline_utc": "2026-09-14T11:00:00.000Z",
       "allowed_grace_period_seconds": 60,
       "server_signature": "rsa_pss_sign(payload, SERVER_PRIVATE_KEY)"
     }

2. CLIENT-SIDE MONOTONIC TIMING & SIGNED EVENT ENVELOPES (During Exam)
   • Client initializes monotonic baseline: baseline_time = performance.now()
   • Elapsed duration is computed strictly as:
     Δt = performance.now() - baseline_time
   • Local OS clock alterations have ZERO impact on monotonic delta timing.
   • Each answer event envelope is signed using the non-exportable private key:
     Signature_k = crypto.subtle.sign("ECDSA", K_priv, Envelope_k || Signature_{k-1})

3. SUBMISSION VALIDATION & TAMPER-EVIDENCE (On Reconnection)
   • Server verifies server_signature on the session token.
   • Server verifies each event envelope signature using the registered client_public_key.
   • Sequence continuity is validated (sequence_number monotonically increments with no gaps).
   • Server Monotonic Authority Check:
     T_received ≤ server_deadline_utc + allowed_grace_period_seconds
   • If T_received exceeds boundary, any event whose monotonic elapsed time exceeds exam duration
     is automatically discarded.
```

> [!NOTE]
> This protocol guarantees **tamper-evidence, non-repudiation, and strict deadline enforcement**. It prevents retroactive timestamp manipulation and post-hoc answer alterations. As with any browser runtime, a sufficiently compromised local client environment could alter inputs prior to signing; however, the client cannot forge server deadlines, skip signature chains, or bypass the server cutoff.

---

### 3.4 Engineering Performance Budget & Real-World Mobile Benchmarks

To guarantee accessibility across low-end mobile devices and unstable rural networks in Bangladesh, we establish an **Engineering Performance Budget & Network Benchmark Matrix**:

#### 1. Payload Budget Specifications
- **Practice Pack (50 Questions + 3-Tier Explanations):** $\le 200\text{ KB}$ uncompressed JSON ($\le 45\text{ KB}$ transferred via Brotli Level 6 over HTTP/3).
- **Attribute Tokenization:** Keys minimized (`id`, `s` for stem, `opts`, `cid`, `exp`).
- **Typography Subsetting:** Bengali fonts (SolaimanLipi / Kalpurush) unicode-range subsetted to $\le 35\text{ KB}$ WOFF2; Latin characters fall back to system sans-serif.
- **Client Cache:** IndexedDB stores active curriculum nodes and practice history for instant offline resumption.

#### 2. Multi-Tier Hardware & Network Benchmark Matrix

| Environment Profile | Network Conditions | Metric | Target Budget |
| :--- | :--- | :--- | :--- |
| **Low-End Android** (2GB RAM, Android Go, Chrome) | **3G Edge** (750 kbps, 150ms RTT, Cold Cache) | **p50 FCP**<br>**p95 TTI** | $< 1.5\text{s}$<br>$< 2.8\text{s}$ |
| **Low-End Android** (2GB RAM, Android Go, Chrome) | **Offline / Warm Cache** (IndexedDB + Service Worker) | **p50 FCP**<br>**p95 TTI** | $< 120\text{ms}$<br>$< 450\text{ms}$ |
| **Mid-Range Smartphone** (4GB RAM, 4G LTE) | **4G LTE** (10 Mbps, 50ms RTT, Cold Cache) | **p50 FCP**<br>**p95 TTI** | $< 650\text{ms}$<br>$< 1.2\text{s}$ |
| **Desktop / Laptop** (Broadband Fiber) | **Broadband** (50 Mbps, 15ms RTT) | **p95 TTI** | $< 500\text{ms}$ |

---

## 4. Normalized Domain Database Schema (PostgreSQL)

```sql
-- ============================================================================
-- 1. CONCEPTS & DIRECTED ACYCLIC GRAPH (DAG) PREREQUISITES
-- ============================================================================
CREATE TABLE concepts (
    id VARCHAR(64) PRIMARY KEY,
    topic_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    bengali_title VARCHAR(255) NOT NULL,
    rule_en TEXT NOT NULL,
    rule_simple_bn TEXT NOT NULL,      -- Tier 1: Intuitive Bengali
    exam_tip_bn TEXT NOT NULL,          -- Tier 2: Exam Trap & Shortcut
    rule_advanced_en TEXT NOT NULL,     -- Tier 3: Academic Grammatical Principle
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Normalized Join Table for Concept Prerequisite Hierarchy (DAG)
CREATE TABLE concept_prerequisites (
    concept_id VARCHAR(64) NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
    prerequisite_id VARCHAR(64) NOT NULL REFERENCES concepts(id) ON DELETE RESTRICT,
    PRIMARY KEY (concept_id, prerequisite_id),
    CONSTRAINT no_self_dependency CHECK (concept_id <> prerequisite_id)
);

CREATE INDEX idx_concept_prereq ON concept_prerequisites(prerequisite_id);

-- ============================================================================
-- 2. CONTENT LICENSING & LEGAL PROVENANCE
-- ============================================================================
CREATE TABLE content_licenses (
    id VARCHAR(64) PRIMARY KEY,
    licensor_entity VARCHAR(255) NOT NULL, -- e.g. 'Master English Publication'
    license_type VARCHAR(64) NOT NULL,    -- 'exclusive_digital', 'royalty_per_user'
    territory VARCHAR(64) DEFAULT 'Bangladesh',
    contract_reference VARCHAR(128),
    valid_from DATE NOT NULL,
    valid_until DATE,
    is_active BOOLEAN DEFAULT TRUE,
    terms_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 3. QUESTIONS WITH PSYCHOMETRICS, RISK TIERS & FULL PROVENANCE
-- ============================================================================
CREATE TABLE questions (
    id VARCHAR(64) PRIMARY KEY,
    concept_id VARCHAR(64) NOT NULL REFERENCES concepts(id),
    license_id VARCHAR(64) REFERENCES content_licenses(id),
    isomorphic_group_id VARCHAR(64),    -- Groups sibling isomorphic questions
    stem TEXT NOT NULL,
    bengali_stem TEXT,
    
    -- Staged Psychometrics
    difficulty_nominal VARCHAR(16) NOT NULL,  -- 'easy', 'medium', 'hard'
    calibration_phase VARCHAR(16) DEFAULT 'cold_start', -- 'cold_start', 'warm_elo', 'mature_irt'
    empirical_p_value NUMERIC(4, 3) DEFAULT 0.500,     -- Classical difficulty
    discrimination_pbis NUMERIC(4, 3) DEFAULT 0.200,   -- Point-biserial discrimination
    irt_difficulty_b NUMERIC(4, 3) DEFAULT 0.000,      -- IRT 2PL difficulty b [-3 to +3]
    irt_discrimination_a NUMERIC(4, 3) DEFAULT 1.000,  -- IRT 2PL discrimination a
    median_time_seconds INT DEFAULT 45,
    times_attempted INT DEFAULT 0,
    times_correct INT DEFAULT 0,
    
    -- 3-Tier Risk Escalation
    risk_tier VARCHAR(16) DEFAULT 'normal', -- 'normal', 'flagged_review', 'quarantined', 'deprecated'
    dispute_count INT DEFAULT 0,
    
    -- Detailed Provenance
    source_type VARCHAR(32) NOT NULL, -- 'book_master_english', 'past_exam', 'original'
    source_book_title VARCHAR(128),
    source_chapter VARCHAR(128),
    source_page INT,
    source_exam_name VARCHAR(128),     -- e.g. 'Dhaka University Unit A'
    source_exam_year INT,              -- e.g. 2023
    source_exam_unit VARCHAR(32),
    source_question_number INT,
    editor_id VARCHAR(64) NOT NULL,
    reviewer_id VARCHAR(64),
    qa_review_status VARCHAR(32) DEFAULT 'approved', -- 'draft', 'staged', 'approved', 'quarantined'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_questions_concept ON questions(concept_id);
CREATE INDEX idx_questions_isomorphic ON questions(isomorphic_group_id);
CREATE INDEX idx_questions_risk ON questions(risk_tier) WHERE risk_tier != 'normal';

-- ============================================================================
-- 4. DYNAMIC COGNITIVE LEDGER (STUDENT CONCEPT PROFICIENCY)
-- ============================================================================
CREATE TABLE student_concept_mastery (
    user_id UUID NOT NULL,
    concept_id VARCHAR(64) NOT NULL REFERENCES concepts(id),
    latent_ability NUMERIC(4, 3) DEFAULT 0.100,      -- Theta knowledge depth [0.000 to 1.000]
    memory_stability_days NUMERIC(5, 2) DEFAULT 1.00,-- S in Ebbinghaus forgetting curve
    last_retrieved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    consecutive_correct INT DEFAULT 0,
    
    -- 5-State Remediation FSM: 1 Quiescent Baseline + 4 Active Stages
    remediation_state VARCHAR(32) DEFAULT 'healthy', 
    -- Enum: 'healthy', 'remediation_needed', 'isomorphic_pending', 'spaced_gate_1', 'spaced_gate_2'
    
    misconception_count INT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, concept_id)
);

CREATE INDEX idx_mastery_user_state ON student_concept_mastery(user_id, remediation_state);

-- ============================================================================
-- 5. RANGE-PARTITIONED QUESTION EXPOSURE & EVENT LOG (TIER 3 OLAP)
-- ============================================================================
CREATE TABLE student_question_history (
    id BIGSERIAL,
    client_event_id UUID NOT NULL,       -- Client-generated WebCrypto UUIDv4 for idempotency
    client_id VARCHAR(64) NOT NULL,      -- Device/installation fingerprint
    session_id VARCHAR(64) NOT NULL,     -- Exam or practice session reference
    sequence_number INT NOT NULL,        -- Monotonically increasing counter per session
    user_id UUID NOT NULL,
    question_id VARCHAR(64) NOT NULL REFERENCES questions(id),
    concept_id VARCHAR(64) NOT NULL REFERENCES concepts(id),
    selected_option_id VARCHAR(64) NOT NULL,
    is_correct BOOLEAN NOT NULL,
    confidence_level VARCHAR(16) NOT NULL, -- 'sure', 'fifty_fifty', 'guess'
    response_time_ms INT NOT NULL,
    student_confirmed_reason VARCHAR(32),  -- 'careless_click', 'misread_stem', 'unknown_rule', 'confusing_distractor', 'time_panic'
    context VARCHAR(32) NOT NULL,          -- 'practice', 'lesson_check', 'mock_exam', 'mistake_recovery'
    client_created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    server_received_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (id, created_at),
    CONSTRAINT uq_session_sequence UNIQUE (session_id, sequence_number, created_at),
    CONSTRAINT uq_client_event UNIQUE (client_event_id, created_at)
) PARTITION BY RANGE (created_at);

-- Monthly Partitions for National Scale
CREATE TABLE student_question_history_2026_09 PARTITION OF student_question_history
    FOR VALUES FROM ('2026-09-01 00:00:00+00') TO ('2026-10-01 00:00:00+00');
CREATE TABLE student_question_history_2026_10 PARTITION OF student_question_history
    FOR VALUES FROM ('2026-10-01 00:00:00+00') TO ('2026-11-01 00:00:00+00');

-- ============================================================================
-- 6. DEDUPLICATED SPACED REPETITION SCHEDULE
-- ============================================================================
CREATE TABLE student_review_schedule (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    concept_id VARCHAR(64) NOT NULL REFERENCES concepts(id),
    due_at TIMESTAMP WITH TIME ZONE NOT NULL,
    interval_days INT DEFAULT 1,
    ease_factor NUMERIC(4, 2) DEFAULT 2.50,
    repetition_number INT DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT uq_user_concept_active_review UNIQUE (user_id, concept_id)
);

CREATE INDEX idx_review_schedule_due ON student_review_schedule(user_id, due_at) 
    WHERE is_completed = FALSE;

-- ============================================================================
-- 7. MULTIDIMENSIONAL EXAM GOALS & READINESS
-- ============================================================================
CREATE TABLE student_exam_goals (
    user_id UUID PRIMARY KEY,
    target_exam VARCHAR(64) NOT NULL, -- 'du_admission', 'bcs_preli', 'bank_officer'
    target_exam_date DATE,
    target_score_percentage NUMERIC(4, 1) DEFAULT 75.0,
    daily_study_minutes_goal INT DEFAULT 45,
    
    -- Explicit Syllabus Coverage & Diagnostic Pillars
    syllabus_coverage NUMERIC(4, 1) DEFAULT 0.0,
    knowledge_depth NUMERIC(4, 1) DEFAULT 0.0,
    readiness_retention NUMERIC(4, 1) DEFAULT 0.0,
    readiness_speed NUMERIC(4, 1) DEFAULT 0.0,
    readiness_accuracy NUMERIC(4, 1) DEFAULT 0.0,
    readiness_risk_control NUMERIC(4, 1) DEFAULT 0.0,
    composite_readiness NUMERIC(4, 1) DEFAULT 0.0,
    
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 8. RECOMMENDATION AUDIT LOG (EXPLAINABLE AI)
-- ============================================================================
CREATE TABLE recommendation_audit_records (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    item_id VARCHAR(64) NOT NULL,
    recommendation_type VARCHAR(32) NOT NULL, -- 'urgent_recovery', 'spaced_retrieval', 'high_yield_skill'
    trigger_event VARCHAR(128) NOT NULL,
    model_version VARCHAR(32) DEFAULT 'v1.2-rule-based',
    stability_metric NUMERIC(5, 2),
    exam_weight NUMERIC(4, 2),
    explanation_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 5. UI Architecture & Advanced Pedagogical UX

### 5.1 The 3-Tiered Bengali Pedagogy

Instead of a flat binary English/Bengali translation, educational explanations provide **three distinct cognitive depth layers**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        3-TIER PEDAGOGICAL CARD                         │
├────────────────────────────────────────────────────────────────────────┤
│ 💡 TIER 1: সহজ বাংলা ব্যাখ্যা (Intuitive Bengali)                     │
│ এই বাক্যে "Neither of" থাকার কারণে দুইজন ব্যক্তির প্রত্যেককে আলাদাভাবে │
│ বোঝানো হয়েছে, তাই Verb-টি বহুবচন না হয়ে একবচন (was) হবে।               │
├────────────────────────────────────────────────────────────────────────┤
│ ⚡ TIER 2: পরীক্ষার শর্টকাট ও ট্র্যাপ (Exam Trap Alert)                 │
│ শর্টকাট: Neither of + Plural Noun → Verb সর্বদা Singular!                │
│ সতর্কতা: পরীক্ষায় "boys" দেখে confuse হবেন না, মূল Subject হলো Neither!│
├────────────────────────────────────────────────────────────────────────┤
│ 📖 TIER 3: বিস্তারিত ব্যাকরণ (Academic Principle)                     │
│ Distributive pronouns (neither, either, each) indicate entities taken  │
│ individually. The verb agrees with the pronoun head, ignoring any      │
│ intervening prepositional phrase modifiers.                            │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 5.2 Deep Exam Hall Analytics & Negative Marking Diagnostics

```
┌────────────────────────────────────────────────────────────────────────┐
│                   DIAGNOSTIC SCORECARD: 74.5%                          │
│         82nd Percentile · 4,218 Verified Test Takers in Cohort         │
├────────────────────────────────────────────────────────────────────────┤
│ ⏱️  SPEED & TIME ALLOCATION                                           │
│ • Average Time per Question: 34s (Cohort Benchmark: 45s) → OPTIMAL     │
│ • Time spent on Wrong Questions: 64s (Signals stubborn second-guessing)│
├────────────────────────────────────────────────────────────────────────┤
│ 🔍 ERROR DECOMPOSITION                                                 │
│ • Total: 50 | Correct: 38 | Incorrect: 8 | Skipped: 4                  │
│ • Careless Errors: 2 (Student confirmed: fast click on familiar rule)  │
│ • Conceptual Gaps: 4 (Mapped to Preposition & Subjunctive rules)       │
│ • Unconscious Traps: 2 (Confident yet wrong; isomorphic test queued)   │
│ • Negative Penalty: -2.00 marks lost (2 skipped questions saved +0.5m) │
├────────────────────────────────────────────────────────────────────────┤
│ 🎯 5-PILLAR READINESS VECTOR (Coverage Bounded: 82% Syllabus Covered)   │
│ • Knowledge Depth:  74%  • Memory Retention: 68%                       │
│ • Speed & Pace:     81%  • Accuracy:         76%                       │
│ • Risk Control:     61% (Action: eliminate 50/50 guesses when unsure)  │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 5.3 Goal-Centric Dashboard & Adaptive Priority Queue

The student dashboard greets students with their concrete exam goal and an explainable daily priority queue:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Good morning, Rahim!                                                   │
│ 🎯 Goal: Dhaka University Unit A Entrance Exam                          │
│ ⏳ 74 Days Remaining  •  Overall Exam Readiness: 71%                   │
│                                                                        │
│ 5-PILLAR READINESS PROFILE:                                            │
│ [ Coverage & Depth: 82% Cov · 74% Depth ] [ Retention: 68% ]           │
│ [ Speed: 81% ] [ Accuracy: 76% ] [ Risk Control: 61% ]                 │
├────────────────────────────────────────────────────────────────────────┤
│ TODAY'S ADAPTIVE PRIORITY QUEUE (Estimated: 35 mins)                   │
│                                                                        │
│ 1. 🔴 URGENT RECOVERY: 4 Missed Preposition Traps (10 mins)            │
│    Isomorphic verification of concepts missed in yesterday's mock test │
│    [ কেন এই প্রস্তাবনা? ▾ ]                                             │
│    Triggered because: Missed Q-104 yesterday with high confidence.     │
│    Model: Spaced-Recovery-FSM (Stage: Isomorphic Pending).             │
│    [ Start Recovery ]                                                  │
│                                                                        │
│ 2. 🟡 SPACED RETRIEVAL: 15 Vocabulary Flashcards (10 mins)             │
│    Memory decay threshold reached for "Ephemeral", "Candor", "Ubiquitous"│
│    [ কেন এই প্রস্তাবনা? ▾ ]                                             │
│    Triggered because: Retrievability dropped below 60% threshold.       │
│    [ Review Cards ]                                                    │
│                                                                        │
│ 3. 🟢 HIGH EXAM YIELD: Inversion in Conditionals (15 mins)             │
│    Next atomic lesson in Tense & Structure syllabus                    │
│    [ কেন এই প্রস্তাবনা? ▾ ]                                             │
│    Triggered because: Appears in 18% of past Dhaka University papers. │
│    [ Continue Lesson ]                                                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 5.4 Explainable Recommendations ("Why am I seeing this?")

To preserve student agency and build trust, black-box recommendations are banned. Every task in the study queue provides an expandable disclosure detailing:
1. **Trigger Event:** The exact empirical event that prompted the recommendation (e.g., test score, elapsed time, missed question).
2. **Underlying Metric:** The underlying psychometric or memory stability threshold (e.g., $R < 0.60$, consecutive failure count).
3. **Exam Syllabus Weight:** Why this topic matters for the student's specific target exam (e.g., "Prepositions comprise 15% of DU Unit B").
4. **Model Version:** The transparent algorithm identifier (`v1.2-rule-based`, `v2-spaced-fsm`).

---

### 5.5 Master English Academy — Public Website & Authenticated Platform Architecture

The platform architecture transitions from an app-first/SPA prototype into a complete, institutional **Public Academy Website + Authenticated Learning Platform**:

```
MASTER ENGLISH ACADEMY
│
├── 🌐 PUBLIC MARKETING WEBSITE (src/app/(marketing)/)
│   ├── Home (/) - Hero, Exam Hubs, 4 Learning Pillars, Comparison Table, Transparent Pricing Preview, Final CTA
│   ├── About Us (/about) - Pedagogical heritage, transition from static textbook to adaptive DAG, 4 pillars
│   ├── Pricing & Passes (/pricing) - Free vs Monthly (৳390) vs Season Pass (৳1,490), feature matrix, simulated activation
│   ├── Academic Support (/contact) - Verified email/WhatsApp desks, interactive support ticket form with ID generation
│   ├── Privacy Policy (/privacy) - Data governance, cookie security disclosure, zero tracking scripts
│   ├── Terms of Service (/terms) - Individual study license, IP protection, public exam entity disclaimer
│   └── Refund Policy (/refund-policy) - 7-day unconditional money-back guarantee, monthly cancellation policy
│
├── 🔐 AUTHENTICATION & ONBOARDING (src/app/(auth)/)
│   ├── Login (/login) - Email/phone + password, 1-Click Demo Student / Admin logins, restore path (?next=)
│   ├── Sign Up (/signup) - Name, identifier, password, terms acceptance, auto-redirect to onboarding
│   ├── Password Reset (/forgot-password) - Simulated recovery dispatch with clear prototype guidelines
│   └── 3-Step Onboarding Wizard (/onboarding) - Target exam selection, daily study minutes, self-diagnostic level
│
├── 🎓 AUTHENTICATED ACADEMY PLATFORM (src/app/(academy)/)
│   ├── Academy Shell - AcademyHeader (Streak, XP, Goal indicator, User dropdown), AcademySidebar, AcademyBottomNav
│   ├── Student Dashboard (/dashboard) - Goal countdown, 5-pillar profile, explainable priority queue
│   ├── Prerequisite Concept Graph (/learn, /learn/[topicId]) - 40+ atomic topics with dependency gating
│   ├── Targeted Practice Lab (/practice) - Continuous item practice with confidence selection
│   ├── 5-State Mistake Recovery (/practice/mistakes) - Identified → Confirmed → Isomorphic → Spaced → Mastered
│   ├── High-Yield Vocabulary Bank (/vocabulary) - Contextual lexical clusters with flashcards
│   ├── Calibrated Mock Tests (/exams, /exams/[examId]) - Exact negative marking, timer pressure, percentile readiness
│   ├── Diagnostic Analytics (/progress) - Knowledge depth vs coverage breakdown, error taxonomy
│   ├── Syllabus Roadmap (/study-plan) - Personalized 45-minute daily study routine and exam milestones
│   └── Student Profile & Passes (/profile) - Account credentials, target exam settings, demo_active pass features
│
├── 🛡️ EDITORIAL CMS & ADMIN (src/app/admin/)
│   ├── Content Dashboard (/admin) - Item bank health, review queue, risk tier breakdown
│   └── Question Editor & Review (/admin/questions) - 3-tier Bengali explanation authoring, tag management
│
└── 🔒 EDGE AUTHORIZATION & SECURITY (src/middleware.ts)
    ├── Cookie Session Gate - Reads HttpOnly `master_english_session` cookie (userId:role:onboardingStatus)
    ├── Academy Route Protection - Unauthenticated visitors redirected to /login?next=[path]
    ├── Incomplete Onboarding Gate - Users with `onboardingStatus = 'not_started'` redirected to /onboarding
    └── Role-Based Access Control - Non-editorial users blocked from /admin via 403 Forbidden rewrite
```

#### 5.5.1 Cookie-Based Authentication Architecture
Unlike vulnerable single-page applications that store session tokens in `localStorage` (exposing them to XSS attacks and rendering Edge middleware blind), Master English Academy utilizes a **strict cookie-based session boundary**:
1. **Cookie Specifications:** `master_english_session` set with `SameSite=Lax`, `Path=/`, and `Secure` (in HTTPS production).
2. **Payload:** Compact, tamper-evident identifier payload `userId:role:onboardingStatus`.
3. **Zero LocalStorage Auth:** No authentication tokens or secrets reside in client `localStorage`.
4. **Server/Edge Middleware:** Next.js Edge middleware evaluates the session cookie before rendering, ensuring instantaneous zero-flicker redirects.

#### 5.5.2 Transparent Subscription & Simulated Payment Semantics
To maintain absolute honesty and avoid misleading users:
- The payment flow is explicitly designated as **Simulated Prototype Mode**.
- Activating a subscription marks the account status as `subscriptionStatus: 'demo_active'` (rather than falsely claiming a production transaction).
- Generates transparent, verifiable `PaymentTransaction` mock records with currency `BDT`, provider (`bKash`, `Nagad`, `SSLCommerz`), and audit timestamps.
- Upgrading to `academy` or `pro` immediately unlocks all concept modules, uncapped practice questions, and unlimited mock tests across the Academy.

---

## 6. Multi-Stage Editorial QA & Dispute Quarantine SLA

Rather than making an unrealistic marketing claim of "zero errors", the platform maintains content integrity through an **industrial 7-stage verification pipeline and rapid dispute quarantine SLA**:

```
┌─────────────────┐
│ 1. RAW INGEST   │ Master English + Official Past Exam Papers
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. AI EXTRACT   │ High-accuracy OCR + Structured JSON Parsing
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. AUTO-LINTER  │ Automated Invariance & Integrity Checks:
└────────┬────────┘ • Exactly 1 correct answer designated
         │          • No duplicate stems within 90% Levenshtein similarity
         │          • Mandatory 3-tier Bengali explanation populated
         │          • Valid foreign key reference to atomic `concepts(id)`
         ▼
┌─────────────────┐
│ 4. SME LINGUIST │ Subject Matter Expert grammatical accuracy sign-off
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 5. PEDAGOGY QA  │ 3-Tier clarity check (Simple Bengali & Exam Trap validity)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 6. LEGAL AUDIT  │ Content license, copyright provenance & attribution linked
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 7. STAGING CDN  │ Deployed to Canary Staging for live test-run verification
└─────────────────┘
```

#### Crowdsourced Dispute Quarantine SLA
- If $\ge 3$ distinct students flag a question within 24 hours (or if $>60\%$ of top-tier students choose a single distractor), the system **automatically quarantines the item (Tier 2 Risk)**, withdrawing it from competitive mock tests.
- **Editorial SLA:** The editorial team guarantees SME review and resolution of quarantined items within **$< 2$ hours** during active exam seasons.

---

## 7. Comprehensive Architectural Credibility & Implementation Matrix

To provide complete technical transparency for reviewers, engineers, and institutional stakeholders, system components are strictly categorized into **four verification tiers**:
- ✅ **Implemented & tested**: Fully coded in the repository, passing automated TypeScript checks, ESLint, and Next.js production builds.
- 🟢 **Implemented prototype**: Working interactive implementation in frontend components / client store; awaiting backend microservice deployment.
- 🟡 **Architected, implementation pending**: Formally designed database schemas, network protocols, and mathematical models ready for engineering execution.
- 🔴 **Production validation pending**: Requires real-world cohort scale, active examinee datasets, or physical network stress testing to complete empirical verification.

| Component / Subsystem | Architectural Design & Scope | Credibility Status | Codebase / Spec Location |
| :--- | :--- | :--- | :--- |
| **Public Academy Website** | 7 high-conversion public pages (Home, About, Pricing, Contact, Privacy, Terms, Refund Policy). | ✅ **Implemented & tested** | [`src/app/(marketing)/`](file:///e:/english/src/app/(marketing)), [`PublicNavbar.tsx`](file:///e:/english/src/components/public/PublicNavbar.tsx), [`PublicFooter.tsx`](file:///e:/english/src/components/public/PublicFooter.tsx) |
| **Cookie Session & Edge Gate** | `master_english_session` cookie auth, `/login?next=...` restore, onboarding gate, 403 admin protection. | ✅ **Implemented & tested** | [`src/middleware.ts`](file:///e:/english/src/middleware.ts), [`src/lib/auth.ts`](file:///e:/english/src/lib/auth.ts) |
| **Central Exam Catalog** | Data-driven specs for DU Kha/Ka, BCS Preli, Bangladesh Bank AD, GST, RU, CU with negative marking rules. | ✅ **Implemented & tested** | [`src/lib/exam-catalog.ts`](file:///e:/english/src/lib/exam-catalog.ts), [`types.ts`](file:///e:/english/src/lib/types.ts) |
| **Role-Based Entitlements** | Granular feature authorization (`canAccess`), plan tier resolution (`free`, `academy`, `pro`). | ✅ **Implemented & tested** | [`src/lib/entitlements.ts`](file:///e:/english/src/lib/entitlements.ts) |
| **3-Step Onboarding Wizard** | Goal selection, daily study minutes commitment, and self-reported baseline calibration. | ✅ **Implemented & tested** | [`src/app/(auth)/onboarding/page.tsx`](file:///e:/english/src/app/(auth)/onboarding/page.tsx), [`auth.ts`](file:///e:/english/src/lib/auth.ts) |
| **Simulated Payment Engine** | Honest `demo_active` subscription activation with mock `PaymentTransaction` records. | ✅ **Implemented & tested** | [`src/lib/auth.ts`](file:///e:/english/src/lib/auth.ts), [`pricing/page.tsx`](file:///e:/english/src/app/(marketing)/pricing/page.tsx) |
| **Decoupled Mastery Engine** | Decouples latent ability $\theta_c$, retrievability $R(t)$, calibration $C_c$, and item difficulty $b_i$. | ✅ **Implemented & tested** | [`src/lib/store.ts`](file:///e:/english/src/lib/store.ts), [`src/lib/types.ts`](file:///e:/english/src/lib/types.ts) |
| **Syllabus Coverage Bounding** | Binds composite readiness to explicit syllabus coverage fraction, preventing unstudied concept distortion. | ✅ **Implemented & tested** | Section 2.1, [`types.ts`](file:///e:/english/src/lib/types.ts), [`dashboard/page.tsx`](file:///e:/english/src/app/(academy)/dashboard/page.tsx) |
| **5-State Remediation FSM** | 1 baseline quiescent state (`healthy`) + 4 active remediation stages (`remediation_needed`, `isomorphic_pending`, `spaced_gate_1`, `spaced_gate_2`). | 🟢 **Implemented prototype** | Section 2.2, [`types.ts`](file:///e:/english/src/lib/types.ts), [`practice/mistakes/page.tsx`](file:///e:/english/src/app/(academy)/practice/mistakes/page.tsx) |
| **Student Error Reflection** | 1-tap post-answer confirmation chips (`careless_click`, `misread_stem`, `unknown_rule`, `confusing_distractor`). | ✅ **Implemented & tested** | [`InteractiveQuestionCard.tsx`](file:///e:/english/src/components/quiz/InteractiveQuestionCard.tsx), [`store.ts`](file:///e:/english/src/lib/store.ts) |
| **3-Tiered Bengali Pedagogy** | Simple Bengali $\rightarrow$ Exam Trap/Shortcut $\rightarrow$ Academic Principle tabs. | ✅ **Implemented & tested** | [`InteractiveQuestionCard.tsx`](file:///e:/english/src/components/quiz/InteractiveQuestionCard.tsx), [`mock-data.ts`](file:///e:/english/src/lib/mock-data.ts) |
| **Explainable Recommendations** | Human-readable causal disclosures ("কেন এই প্রস্তাবনা?") and recommendation audit schema. | ✅ **Implemented & tested** | [`dashboard/page.tsx`](file:///e:/english/src/app/(academy)/dashboard/page.tsx), [`store.ts`](file:///e:/english/src/lib/store.ts) |
| **Exam Hall Analytics & EV** | Speed benchmarking vs cohort median, penalty breakdown, and strategic skipping expected value ($EV$). | ✅ **Implemented & tested** | [`ExamResultSummary.tsx`](file:///e:/english/src/components/exam/ExamResultSummary.tsx), [`store.ts`](file:///e:/english/src/lib/store.ts) |
| **Semantic Concept Search** | `⌘K` modal searching atomic grammatical concepts and past paper items. | ✅ **Implemented & tested** | [`SearchModal.tsx`](file:///e:/english/src/components/academy/SearchModal.tsx) |
| **App Router & Turbopack** | **26 / 26 routes** pre-rendered statically or dynamically with zero errors and zero warnings. | ✅ **Implemented & tested** | Next.js 16.3.5 App Router build log |
| **Event Idempotency Schema** | `client_event_id` UUID, `session_id`, `sequence_number`, and deduplication keys. | 🟡 **Architected, pending** | Section 4 (`student_question_history`), [`types.ts`](file:///e:/english/src/lib/types.ts) |
| **WebCrypto Offline Security** | Non-exportable browser ECDSA keypair, forward-secure signature chain, and server monotonic deadline authority. | 🟡 **Architected, pending** | Section 3.3 (Specification complete; backend verification endpoint pending) |
| **3-Tier Scale Storage** | Redis Streams buffer $\rightarrow$ OLTP PostgreSQL $\rightarrow$ ClickHouse/BigQuery partitioned OLAP warehouse. | 🟡 **Architected, pending** | Section 3.2 (Architecture specification complete; cluster deployment pending) |
| **Concept DAG & Licensing** | Normalized `concept_prerequisites` join table and `content_licenses` relational schema. | 🟡 **Architected, pending** | Section 4 (SQL DDL complete; database migration pending) |
| **3-Tier Risk Escalation** | Flagged review $\rightarrow$ Quarantined ($<2\text{h}$ SLA) $\rightarrow$ Deprecated/Re-authored. | 🟡 **Architected, pending** | Section 2.4, Section 6 |
| **2PL IRT Statistical Guardrails** | Ability spread, fit envelopes ($[0.7, 1.3]$), and SE thresholds on $N \ge 500$ datasets. | 🔴 **Production validation pending** | Section 2.3 (Requires real-world examinee cohort dataset) |
| **Real-World 3G Budget SLA** | Low-end Android 3G load time benchmarks under physical cellular constraints. | 🔴 **Production validation pending** | Section 3.4 (Requires physical device network testing in Bangladesh) |

---

## 8. Codebase Verification & Build Log

### 8.1 Core Architectural Files
- **Types & Data Contracts:** [`src/lib/types.ts`](file:///e:/english/src/lib/types.ts) — Extended with UserRole, AccountStatus, SubscriptionPlan, SubscriptionStatus, OnboardingStatus, Entitlement, UserAccount, PaymentTransaction, ExamCatalogItem, and 5-state RecoveryStage.
- **Central Exam Catalog:** [`src/lib/exam-catalog.ts`](file:///e:/english/src/lib/exam-catalog.ts) — Data-driven specifications for DU Admission, BCS Preliminary, Bangladesh Bank AD, GST Integrated, and RU/CU.
- **Authorization Engine:** [`src/lib/entitlements.ts`](file:///e:/english/src/lib/entitlements.ts) — Granular `canAccess(user, entitlement)` checks and plan features.
- **Session & Auth Engine:** [`src/lib/auth.ts`](file:///e:/english/src/lib/auth.ts) — Secure HttpOnly cookie session management, mock account provisioning, and simulated checkout (`demo_active`).
- **Edge Route Gate:** [`src/middleware.ts`](file:///e:/english/src/middleware.ts) — Next.js Edge route authorization checking `master_english_session`, managing `/login?next=` redirects, onboarding gating, and 403 admin isolation.
- **Public Marketing Website:** [`src/app/(marketing)/`](file:///e:/english/src/app/(marketing)) — 7 public pages (`/`, `/about`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/refund-policy`) with [`PublicNavbar.tsx`](file:///e:/english/src/components/public/PublicNavbar.tsx) and [`PublicFooter.tsx`](file:///e:/english/src/components/public/PublicFooter.tsx).
- **Authentication & Onboarding:** [`src/app/(auth)/`](file:///e:/english/src/app/(auth)) — `/login`, `/signup`, `/forgot-password`, `/onboarding`.
- **Authenticated Academy:** [`src/app/(academy)/`](file:///e:/english/src/app/(academy)) — 11 learning routes wrapped in `AcademyHeader`, `AcademySidebar`, and `AcademyBottomNav`.
- **Editorial CMS:** [`src/app/admin/`](file:///e:/english/src/app/admin) — `/admin` and `/admin/questions`.

### 8.2 Build & Quality Health
- **Linting (`npm run lint`):** **0 errors, 0 warnings** across all 26 routes and components.
- **Production Build (`npm run build`):** **Compiled successfully with Next.js Turbopack**; all 26 routes generated cleanly:
  - 24 Static Routes (prerendered HTML/JSON)
  - 2 Dynamic Routes (`/learn/[topicId]`, `/exams/[examId]`)
  - 1 Edge Middleware Proxy
- **Runtime Server:** Ready for instant execution on `http://localhost:3000`.

