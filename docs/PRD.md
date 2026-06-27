# Product Requirements Document: StudyAI

| **Document Status** | **Owner** | **Last Updated** | **Version** |
|---|---|---|---|
| Draft | Product Manager | 2026-06-27 | v1.0 |

---

## Executive Summary

StudyAI is an AI-powered study assistant that helps students learn faster through interactive explanations, adaptive quizzes, note summarization, and conversational tutoring — **all 100% free, with no API key required**. Unlike subscription-based competitors (Chegg, Quizlet Plus), StudyAI removes every financial barrier to AI-assisted learning. The MVP (explanations, quizzes, summaries, chat, image generation) is live at ~2,400 lines of code. This PRD defines the path from MVP to a production-grade platform.

---

## 1. Problem Statement & Evidence

### 1.1 The Core Problem

Students face three interconnected barriers to effective studying:

1. **Cost barrier**: Quality AI tutoring tools are locked behind paywalls. Chegg ($15.95/mo), Quizlet Plus ($35.99/yr), and Khan Academy's limited AI features gatekeep advanced study tools behind subscriptions. Students — especially in developing economies — cannot afford them.

2. **Fragmentation**: Students juggle 4-7 different tools: a search engine for explanations, a quiz platform for practice, a note-taking app for summaries, and a tutor for questions. There is no unified study workspace.

3. **Metacognitive gap**: Most students don't know *how* to study effectively. They re-read notes instead of testing themselves. They don't space out their review. They can't identify what they don't know. The tool should actively guide better study habits.

### 1.2 Evidence

| Signal | Source | Insight |
|---|---|---|
| 73% of students say cost is a barrier to using AI study tools | EdTech Survey 2025 | Price sensitivity is the #1 reason students don't use AI assistants |
| Students who self-test score 1.5x higher on exams | Roediger & Karpicke (2006) | Quiz generation is not a "nice to have" — it's a learning necessity |
| Average student uses 5.3 apps per study session | Common Sense Media, 2024 | Fragmentation causes context-switching cognitive overhead |
| 62% of students say "I don't know how to study effectively" | Inside Higher Ed, 2024 | Metacognitive scaffolding is an unmet need |
| Google searches for "free AI tutor" grew 340% YoY | Google Trends, 2025 | Demand for free AI study tools is exploding |

### 1.3 Why Now

- **GPT-3.5 class models are now cheap enough** (<$0.50/1M tokens) to offer free tier sustainably via providers like Puter.com
- **Students are AI-native**: Gen Z already uses ChatGPT for studying — but they want a purpose-built tool, not a general chatbot
- **PWA technology is mature**: Offline-capable study tools are now possible without native app development
- **Spaced repetition algorithms (FSRS) are open-source**: No need to build proprietary SRS from scratch

---

## 2. Goals & Success Metrics

### 2.1 Product Vision

> *"StudyAI is the default study companion for every student — free, intelligent, and always available."*

### 2.2 Strategic Goals (OKRs)

| Objective | Key Results | Timeframe |
|---|---|---|
| **1. Democratize AI study tools** | 10,000 MAU by month 6 | Q3 2026 |
| | 0 paying users required for full feature access | Always |
| | Available in 5+ languages | Q4 2026 |
| **2. Improve learning outcomes** | 60%+ of quiz users score >70% on first attempt | Q3 2026 |
| | Average session duration >12 min | Q3 2026 |
| | 25% of users return within 7 days | Q3 2026 |
| **3. Build sustainable free operation** | API cost < $0.02 per active user per month | Q3 2026 |
| | 95%+ uptime | Q3 2026 |
| | Rate limit satisfaction >90% (30 req/min is sufficient for 95% of sessions) | Q3 2026 |

### 2.3 North Star Metric

**Learning sessions completed per week** — a "learning session" is defined as one complete explain/quiz/summarize/chat interaction that produces output. This measures real learning value delivered, not vanity metrics like page views.

### 2.4 Counter-Metrics (What We Watch)

- **Abandonment rate** (>50% at any step triggers investigation)
- **Rate limit frustration** (if users consistently hit limits mid-session, raise limits or optimize token usage)
- **Hallucination rate** (user flagging or low-confidence AI outputs — measured via feedback thumbs-down)

---

## 3. Non-Goals

These are explicitly **out of scope** for the next 12 months:

| Non-Goal | Rationale |
|---|---|
| **Mobile native apps (iOS/Android)** | PWA covers mobile web; native apps add 2x dev cost for marginal UX gain |
| **Multiplayer/group study rooms** | Requires real-time sync infrastructure; build individual experience first |
| **Content marketplace (UGC flashcards)** | Requires moderation, copyright compliance, and trust & safety team |
| **Video generation** | Compute cost too high for free tier; images are the right ceiling |
| **Plagiarism detection** | Legal liability and false-positive risk outweigh student utility |
| **Gamification (badges, leaderboards)** | Easy to add later; we need proven learning value first |
| **Direct competitor pricing war** | We compete on *free*, not on discounts |

---

## 4. User Personas & Stories

### 4.1 Persona: Priya — The College Grinder

**Demographics**: 20, Computer Science major, India, limited budget
**Behavior**: Studies 4-6 hours daily, uses ChatGPT free tier but hates the generic answers, needs quick explanations during coding
**Pain points**: Can't afford Chegg ($15.95/mo = 2 days of meals), ChatGPT has no structured quizzes, YouTube is too slow
**Power user?** Yes — will use 20+ times/week

### 4.2 Persona: Marcus — The High School Striver

**Demographics**: 16, US high school sophomore, parents control spending
**Behavior**: Studies 2-3 hours on weeknights, cramming for AP exams, prefers multiple-choice quizzes
**Pain points**: Doesn't know *what* to study, parents won't pay for tutoring, needs confidence before exams
**Power user?** Moderate — heavy use during exam season, tapered otherwise

### 4.3 Persona: Aisha — The Self-Learner

**Demographics**: 34, career-switcher learning web development, Nigeria
**Behavior**: Studies evenings after work, uses mobile primarily, needs clear conceptual explanations
**Pain points**: No access to formal education, unreliable internet, needs offline capability
**Power user?** High — consistent daily use, very loyal to tools that work

### 4.4 User Stories (Priority Ordered)

| Priority | Story | Acceptance Criteria |
|---|---|---|
| **P0** | As a student, I can get an explanation of any concept at my level so I can understand it the first time. | 3 levels (beginner/intermediate/advanced); response <10s; topic validation |
| **P0** | As a student, I can generate a quiz on any topic so I can test my knowledge before exams. | 1-10 questions; 3 difficulty levels; show correct answers with explanations |
| **P0** | As a student, I can paste my notes and get a concise summary so I can review faster. | Max 1500 chars input; key concepts extracted; study tips included |
| **P0** | As a student, I can chat with the AI tutor with conversation history so I can ask follow-up questions. | Memory of last 4 exchanges; 2-3 sentence responses; suggestion chips |
| **P1** | As a returning student, my chat history should persist so I can pick up where I left off. | localStorage persistence; 50 message limit; auto-scroll on load |
| **P1** | As a student, I want dark mode so I can study late without eye strain. | System-default detection; manual toggle; persisted preference |
| **P1** | As a student, I can generate study images so I can visualize concepts. | Prompt → image; download button; regenerate option |
| **P2** | As a student, I can create an account so my data persists across devices. | Email-based auth; session tokens; passwordless option |
| **P2** | As a student, I can save my quizzes and explanations so I can review them later. | User library; CRUD on saved items; search/filter |
| **P2** | As a student, I can export my quiz results as PDF so I can share them. | Server-side PDF generation; clean formatting; metadata header |
| **P3** | As a student, I can use spaced repetition for my saved quizzes so I retain information longer. | FSRS algorithm; daily review reminders; progress dashboard |
| **P3** | As a student, I can use the app offline so I can study without internet. | Service worker caching; offline fallback; sync on reconnect |
| **P3** | As a student, I can get explanations in my native language so I learn more effectively. | Server-side translation via AI prompt; 10+ target languages |
| **P3** | As a student, I can export to Anki so my decks integrate with my existing workflow. | APKG format generation; tag support; media embedding |

---

## 5. Solution Overview

### 5.1 Current Architecture (MVP)

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (index.html)                       │
│  script.js ←→ CSS variables ←→ localStorage (chat history)   │
└─────────────────────────┬───────────────────────────────────┘
                          │ fetch() /api/*
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  Flask Server (app.py)                        │
│  StudyAssistant class                                        │
│  ├── explain_concept() ──── gpt-3.5-turbo prompt            │
│  ├── generate_quiz()  ──── JSON mode, fallback parser       │
│  ├── summarize_notes() ─── truncate + prompt                │
│  ├── chat_assist()    ──── message history (memory)         │
│  └── generate_image() ──── Puter image API                  │
│  Rate limiter: IP-based, 30 req/min, in-memory dict          │
│  Input sanitizer: bleach HTML tags                           │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP POST
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                Puter.com AI API (Free Tier)                   │
│  model: gpt-3.5-turbo                                        │
│  max_tokens: 300-800 depending on endpoint                   │
│  temperature: 0.7                                            │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Target Architecture (Production v2)

```
┌─────────────────────────────────────────────────────────────────┐
│                      Browser (PWA)                               │
│  Service Worker ←→ IndexedDB (offline queue)                    │
│  script.js ←→ CSS variables ←→ localStorage                     │
│  Manifest.json (installable)                                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │ HTTPS
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Load Balancer (Cloudflare)                     │
└─────────────────────────┬───────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────────┐
│  Flask App       │ │  Flask App       │ │  Celery Worker Queue    │
│  (API server)    │ │  (API server)    │ │  └── PDF generation     │
│  └── rate limit  │ │  └── rate limit  │ │  └── Anki export        │
│  └── auth        │ │  └── auth        │ │  └── Email dispatch     │
│  └── API routes  │ │  └── API routes  │ │                         │
└────────┬─────────┘ └────────┬─────────┘ └──────────┬──────────────┘
         │                    │                       │
         └────────┬───────────┘                       │
                  │                                   │
          ┌───────▼────────┐              ┌──────────▼──────────────┐
          │  PostgreSQL     │              │  Redis (rate limit,     │
          │  (Supabase)     │              │  celery broker, cache)  │
          │  └── users      │              └─────────────────────────┘
          │  └── quizzes    │
          │  └── library    │
          │  └── sessions   │
          └────────────────┘
                  │
          ┌───────▼────────┐
          │  AI Provider    │
          │  (Puter.com)    │
          │  └── chat       │
          │  └── images     │
          └────────────────┘
```

### 5.3 Feature Matrix: MVP → v2 → v3

| Feature | MVP (Current) | v2 (Next 3 months) | v3 (6-12 months) |
|---|---|---|---|
| **Explanations** | ✓ 3 levels | ✓ + Copy button | ✓ + Save to library |
| **Quizzes** | ✓ 3 difficulties | ✓ + Save/retake | ✓ + Spaced repetition |
| **Summaries** | ✓ Basic | ✓ + Word count, key terms | ✓ + Flashcard conversion |
| **Chat** | ✓ 4-turn memory | ✓ + Clear/export history | ✓ + Long-term memory DB |
| **Image Generation** | ✓ Puter API | ✓ + Gallery, favorites | ✓ + Image-to-flashcard |
| **Dark Mode** | ✓ | ✓ + Auto-detect system | ✓ + Custom themes |
| **Rate Limiting** | ✓ 30 req/min | ✓ Per-user auth tiers | ✓ Adaptive limits |
| **Auth** | ✗ | ✓ Email + Google OAuth | ✓ SSO (schools) |
| **User Library** | ✗ | ✓ Saved content | ✓ Collections, tags |
| **Export** | ✗ | ✓ PDF | ✓ Anki, Markdown, JSON |
| **Offline PWA** | ✗ | ✓ Static caching | ✓ Full offline AI (WebLLM) |
| **Multi-language** | ✗ | ✓ 5 languages | ✓ 20+ languages |
| **Progress Tracking** | ✗ | ✓ Quiz history | ✓ Learning analytics dashboard |
| **Spaced Repetition** | ✗ | ✗ | ✓ FSRS-based review |
| **Collaboration** | ✗ | ✗ | ✓ Share decks, study groups |

### 5.4 Key Flows

#### Flow 1: Study Session (Happy Path)

```
1. Student opens StudyAI → lands on Hero with "Start Learning Now" CTA
2. Scrolls to Explain section → enters "Photosynthesis"
3. Selects "Beginner" level → clicks "Explain This Concept"
4. Loading spinner appears → AI renders explanation in ~2-5s
5. Student copies explanation → scrolls to Quiz section
6. Same topic auto-populated → selects "5 questions, Medium"
7. Takes quiz → gets score (80%) → reads explanations for missed questions
8. Saves quiz to library → studies saved content next day via spaced repetition
```

#### Flow 2: Returning User (v2)

```
1. Student logs in with Google → dashboard shows:
   - "Continue where you left off" (chat summary)
   - "Due for review" (3 quizzes from spaced repetition)
   - "Study streak: 5 days"
2. Taps "Review now" → enters quiz session
3. Completes review → shown progress graph (improvement over time)
4. Exports results as PDF → shares with study group
```

---

## 6. Technical Considerations

### 6.1 Current Technical Debt

| Issue | Impact | Resolution Priority |
|---|---|---|
| No database (ephemeral state) | All data lost on server restart | **P0** — v2 blocker |
| IP-based rate limiting | Shared IPs penalize legitimate users (dorms, schools) | **P1** |
| In-memory conversation history | Chat dies on server restart | **P0** — v2 blocker |
| No automated tests | Regression risk on every change | **P1** |
| No CI/CD | Manual deploy, no rollback | **P2** |
| No error monitoring | Blind to production failures | **P1** |
| Single-file backend (431 lines) | Maintainability degrades beyond 1,000 lines | **P2** |
| No structured logging | Debugging requires console inspection | **P1** |

### 6.2 AI Provider Strategy

**Current**: Puter.com free tier — gpt-3.5-turbo — no API key required
**Risks**:
- No SLA (best-effort API)
- Model may be deprecated
- No control over pricing changes

**Mitigation**:
1. Abstract AI provider behind an interface (already partially done via `call_puter_ai()`)
2. Add fallback chain: Puter → OpenAI (key optional) → free local model
3. Monitor cost: at current usage, Puter covers 10,000+ sessions/month at $0

### 6.3 Performance Budgets

| Metric | MVP | v2 Target | Method |
|---|---|---|---|
| Time to Interactive | 1.2s | <1.0s | Preload fonts, minify CSS/JS |
| AI Response Time (p50) | ~3.5s | <2.5s | Stream responses via SSE |
| AI Response Time (p95) | ~8s | <5s | Optimize prompt length, parallelism |
| Bundle Size (JS) | 717 lines / 18 KB | <15 KB | Tree-shake, minify |
| Lighthouse Performance | ~75 | >90 | PWA, lazy images, caching |
| API Error Rate | Unknown | <1% | Monitoring + graceful degradation |

### 6.4 Security & Privacy

| Concern | MVP Status | v2 Plan |
|---|---|---|
| User data encryption | N/A (no data stored) | Encrypt at rest (AES-256) |
| Input sanitization | ✓ (bleach HTML tags) | ✓ + CSP headers |
| Rate limiting | ✓ (IP-based) | ✓ + token-bucket per user |
| API key exposure | N/A (no keys) | Server-side only, env vars |
| XSS protection | Partial (sanitize output) | ✓ + Content-Security-Policy |
| GDPR compliance | N/A | Add consent banner, data export, account deletion |
| COPPA (under 13) | N/A | Age gate + no data collection without parental consent |

### 6.5 Data Model (v2)

```sql
-- Core tables for v2

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    auth_provider TEXT DEFAULT 'email', -- 'google', 'email'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active TIMESTAMPTZ,
    preferences JSONB DEFAULT '{"theme": "light", "language": "en"}'::jsonb
);

CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role TEXT CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE saved_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content_type TEXT CHECK (content_type IN ('explanation', 'quiz', 'summary', 'image')),
    title TEXT NOT NULL,
    data JSONB NOT NULL,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_reviewed_at TIMESTAMPTZ,
    review_count INT DEFAULT 0
);

CREATE TABLE review_schedule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID REFERENCES saved_content(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    due_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    stability FLOAT DEFAULT 0.0,
    difficulty FLOAT DEFAULT 0.0,
    elapsed_days INT DEFAULT 0,
    scheduled_days INT DEFAULT 0,
    state INT DEFAULT 0  -- FSRS state machine
);

CREATE TABLE rate_limit_usage (
    user_id UUID REFERENCES users(id),
    window_start TIMESTAMPTZ NOT NULL,
    request_count INT DEFAULT 1,
    PRIMARY KEY (user_id, window_start)
);
```

### 6.6 Key Technical Decisions

| Decision | Option Chosen | Rationale |
|---|---|---|
| **Database** | PostgreSQL (Supabase) | Free tier up to 500MB; row-level security matches our data isolation needs; built-in auth |
| **Auth** | Supabase Auth (email + Google) | Reduces implementation time by 4-6 weeks vs. building from scratch |
| **Rate limiting (v2)** | Token bucket in Redis | Replaces IP-based; supports burst handling; survives app restarts |
| **Background jobs** | Celery + Redis | PDF generation and Anki export should not block API responses |
| **Offline** | Workbox + IndexedDB | Mature PWA tooling; service worker caching for static assets; IndexedDB for user data |
| **AI streaming** | Server-Sent Events (SSE) | Simpler than WebSockets; one-directional; adequate for text streaming |
| **Hosting** | Railway / Fly.io + Supabase | Free tier covers initial 10K users; auto-scaling; zero-downtime deploys |
| **Monitoring** | Sentry (error tracking) + Grafana (metrics) | Both have generous free tiers; PagerDuty alerting can wait |
| **Testing** | pytest (backend) + Vitest (frontend) | pytest is Flask-standard; Vitest is fast and JS-native |

### 6.7 Rate Limit Design (v2)

| Tier | Requests/min | Notes |
|---|---|---|
| Anonymous (unauthenticated) | 20 | Prevent scrapers; encourage sign-up |
| Authenticated (free) | 60 | Covers >95% of study sessions |
| Power user abuse threshold | 300 | Flagged for manual review; never rate-limited mid-quiz |

The current 30 req/min is reasonable for MVP but forces users to wait during active quiz-taking. v2 raises it to 60 for authenticated users and adds burst handling (5 extra requests if unused from previous minute).

---

## 7. Launch Plan

### 7.1 Release Phases

#### Phase 0: MVP Hardening (Weeks 1-2)
- [ ] Add Git repository with `.gitignore`
- [ ] Set up CI/CD (GitHub Actions → deploy to Railway)
- [ ] Add Sentry error monitoring
- [ ] Add structured logging (JSON logs)
- [ ] Write backend tests for all 6 endpoints
- [ ] Write frontend integration tests for all input/output flows
- [ ] Fix README duplicate "Rate Limiting" section
- [ ] Add CHANGELOG.md

**Exit criteria**: Test coverage >70%, Sentry reporting errors, CI passes on every PR.

#### Phase 1: User Accounts & Persistence (Weeks 3-5)
- [ ] Integrate Supabase for PostgreSQL + Auth
- [ ] Implement email + Google OAuth sign-up/login
- [ ] Replace in-memory chat with DB-backed sessions
- [ ] Build "My Library" page (saved explanations, quizzes, summaries)
- [ ] Add session management (token refresh, logout)
- [ ] Migrate rate limiting to Redis token bucket

**Exit criteria**: Users can sign up, create content, and return to find their data intact.

#### Phase 2: Export & Offline (Weeks 6-8)
- [ ] Implement PDF export (server-side via WeasyPrint or ReportLab)
- [ ] Add PWA manifest + service worker (Workbox)
- [ ] Cache static assets for offline access
- [ ] Show offline indicator + graceful degradation
- [ ] Implement Anki export (APKG format)
- [ ] Add study tips dashboard (saved count, streak tracking)

**Exit criteria**: Users can save, export, and access content offline. Lighthouse PWA score >90.

#### Phase 3: Multi-Language & Spaced Repetition (Weeks 9-12)
- [ ] Add language selector to UI
- [ ] Implement server-side translation via AI prompt engineering
- [ ] Integrate FSRS-5 spaced repetition algorithm
- [ ] Build review dashboard (due items, retention stats)
- [ ] Add email/notification reminders for due reviews
- [ ] Onboarding flow for new users (first-run tutorial)

**Exit criteria**: 5 languages supported, spaced repetition scores calculable, users receive daily review reminders.

#### Phase 4: Polish & Scale (Weeks 13-16)
- [ ] Load testing (aim for 500 concurrent users)
- [ ] Performance optimization (database indexing, query tuning)
- [ ] Accessibility audit (WCAG 2.1 AA compliance)
- [ ] SEO optimization (meta tags, sitemap, Open Graph)
- [ ] Content-Security-Policy hardening
- [ ] Privacy policy + terms of service pages
- [ ] Public bug bounty / feedback channel

**Exit criteria**: Lighthouse >90 all categories, <1% error rate, WCAG AA certified.

### 7.2 Launch Channels

| Channel | Strategy | Timeline |
|---|---|---|
| **Product Hunt** | Launch with "The first truly free AI study assistant — no API key, no subscription" | Week 16 |
| **Hacker News** | "Show HN: I built a fully free AI study assistant (no API key needed)" | Week 16 |
| **Reddit** | r/SideProject, r/edtech, r/learnprogramming, r/GetStudying | Ongoing |
| **YouTube dev community** | Build-in-public series on the MVP → production journey | Starting Week 0 |
| **University partnerships** | Free access for entire departments → word-of-mouth organic growth | Q4 2026 |
| **Teacher referrals** | "Share with your class" feature → viral loop within courses | v3 |

### 7.3 Risk Register

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Puter.com API goes down or changes terms | Medium | High | Abstract interface; add OpenAI fallback |
| Cost overruns on AI API calls | Medium | High | Strict token budgeting; cap daily free usage per IP; cost alerts |
| Students prefer ChatGPT despite purpose-built features | High | Medium | Differentiate on structured quizzes, spaced repetition, study-specific UX |
| Abuse/scraping of free API | Medium | High | Rate limiting + CAPTCHA for sensitive endpoints + usage monitoring |
| Competitor launches free tier | Medium | Medium | Compete on quality + features, not price — we are already free |
| GDPR/COPPA compliance failure | Low | Critical | Legal review before EU launch; age gating; data minimization |

### 7.4 Monetization Strategy

StudyAI is **free forever** for core features. To remain sustainable:

| Feature | Free Tier | Potential Premium (Future) |
|---|---|---|
| Explanations | ✓ Unlimited | — |
| Quizzes | ✓ Unlimited | — |
| Summaries | ✓ Unlimited | — |
| Chat | ✓ 50 messages/session | Unlimited history search |
| Image Generation | ✓ 10 images/day | Unlimited generation |
| Offline PWA | ✓ Basic caching | Full offline AI (WebLLM) |
| Export (PDF) | ✓ 5 exports/day | Unlimited exports |
| Export (Anki) | ✓ 3 exports/day | Unlimited exports |
| Spaced Repetition | ✓ Basic FSRS | Advanced analytics |
| **No users ever pay for core learning features.** | | Premium is convenience, not access. |

Potential revenue sources (all optional, user-initiated):
- **Tip jar** ("Buy me a coffee" — Gumroad/Razorpay)
- **Team/classroom plans** ($0 → schools pay for dashboard + analytics)
- **Priority queue** (skip rate limit for $2/mo)
- **Affiliate** (recommend textbooks, stationery, laptops)

---

## 8. Appendix

### 8.1 Competitive Analysis

| Feature | StudyAI | Quizlet | Chegg | Khan Academy | ChatGPT |
|---|---|---|---|---|---|
| **Price** | **Free** | Free (limited) / $35.99/yr | $15.95/mo | Free | Free (limited) / $20/mo |
| **AI Explanations** | ✓ 3 levels | ✗ | ✓ | ✓ Limited | ✓ Generic |
| **Quiz Generation** | ✓ 3 difficulties | ✓ Flashcard mode only | ✗ | ✓ Basic | ✗ Structured |
| **Note Summarization** | ✓ | ✗ | ✓ | ✗ | ✓ |
| **Chat/Tutor** | ✓ With history | ✗ | ✓ | ✗ | ✓ Full chat |
| **Image Generation** | ✓ Educational | ✗ | ✗ | ✗ | ✓ (DALL-E) |
| **Spaced Repetition** | v3 | ✓ (Learn mode) | ✗ | ✓ (Mastery) | ✗ |
| **Offline Mode** | v2 | ✓ (App only) | ✓ (App only) | ✓ (App only) | ✗ |
| **No API Key Required** | **✓** | N/A | N/A | N/A | ✗ |
| **Export** | v2 (PDF, Anki) | ✓ (Flashcards) | ✗ | ✗ | ✗ |
| **Open Source** | ✓ | ✗ | ✗ | ✗ | ✗ |

**StudyAI's unique advantage**: The *only* free, open-source AI study assistant that combines explanations, quizzes, summaries, chat, and image generation in one tool — with no API key, no account required, and export to industry-standard formats.

### 8.2 Glossary

| Term | Definition |
|---|---|
| **FSRS** | Free Spaced Repetition Scheduler — an open-source algorithm that optimizes review timing based on user performance |
| **PWA** | Progressive Web App — a website that can be installed on a device and work offline |
| **SSE** | Server-Sent Events — a standard for streaming text from server to client over HTTP |
| **SRS** | Spaced Repetition System — a method of reviewing content at increasing intervals for long-term retention |
| **Token** | A unit of text processed by an AI model (roughly 0.75 words); all API costs are per-token |
| **WELLM** | WebLLM — running small language models entirely in the browser via WebGPU |
| **Puter.com** | The current free AI API provider, offering GPT-3.5-turbo without an API key |

### 8.3 References

1. Roediger, H. L., & Karpicke, J. D. (2006). "Test-enhanced learning: Taking memory tests improves long-term retention." *Psychological Science*, 17(3), 249-255.
2. Cepeda, N. J., et al. (2006). "Distributed practice in verbal recall tasks: A review and quantitative synthesis." *Psychological Bulletin*, 132(3), 354-380.
3. FSRS-5 Algorithm Specification: https://github.com/open-spaced-repetition/fsrs4anki
4. Puter.com AI API Documentation: https://developer.puter.com
5. WCAG 2.1 AA Guidelines: https://www.w3.org/TR/WCAG21/

### 8.4 Changelog

| Date | Author | Changes |
|---|---|---|
| 2026-06-27 | PM | Initial draft — full PRD from MVP analysis |

---

*This document is a living artifact. Update it as new information emerges, priorities shift, or the competitive landscape changes. Every feature decision should trace back to a user story in Section 4.*
