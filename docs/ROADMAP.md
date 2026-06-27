# StudyAI — Development Roadmap

> **Version:** 1.0  
> **Status:** Active  
> **Last Updated:** 2026-06-27  
> **Total Effort Estimate:** ~1,200 engineer-hours over 16 weeks

---

## Table of Contents

1. [Now / Next / Later View](#now--next--later-view)
2. [RICE-Prioritized Feature Backlog](#rice-prioritized-feature-backlog)
3. [Phase 0: Foundation (Week 1)](#phase-0-foundation-week-1)
4. [Phase 1: Persistence (Weeks 2–3)](#phase-1-persistence-weeks-2-3)
5. [Phase 2: Enhanced AI (Weeks 4–5)](#phase-2-enhanced-ai-weeks-4-5)
6. [Phase 3: User System (Weeks 6–7)](#phase-3-user-system-weeks-6-7)
7. [Phase 4: Learning Tools (Weeks 8–10)](#phase-4-learning-tools-weeks-8-10)
8. [Phase 5: PWA & Mobile (Weeks 11–12)](#phase-5-pwa--mobile-weeks-11-12)
9. [Phase 6: Production Hardening (Weeks 13–14)](#phase-6-production-hardening-weeks-13-14)
10. [Phase 7: Launch (Weeks 15–16)](#phase-7-launch-weeks-15-16)
11. [Milestone Summary](#milestone-summary)
12. [Risk Register](#risk-register)

---

## Now / Next / Later View

```
NOW (Week 1)                         NEXT (Weeks 2–7)                     LATER (Weeks 8–16)
╔══════════════════════════╗         ╔══════════════════════════╗          ╔══════════════════════════╗
║  Phase 0: Foundation     ║         ║  Phase 1: Persistence    ║          ║  Phase 4: Learning Tools ║
║  └─ Git init             ║         ║  └─ SQLite database      ║          ║  └─ FSRS implementation  ║
║  └─ Fix .env + .gitignore║         ║  └─ User sessions        ║          ║  └─ Anki export          ║
║  └─ Fix static path      ║         ║  └─ Chat history         ║          ║  └─ PDF generation       ║
║  └─ AGENTS.md updates    ║         ║  └─ Quiz tracking        ║          ║  └─ Progress dashboard   ║
║  └─ CI/CD setup          ║         ║                          ║          ║                          ║
║                           ║         ║  Phase 2: Enhanced AI   ║          ║  Phase 5: PWA & Mobile   ║
║  QUICK WINS:             ║         ║  └─ Multi-model chain    ║          ║  └─ Service worker       ║
║  └─ Add CHANGELOG.md     ║         ║  └─ Request caching      ║          ║  └─ Offline mode         ║
║  └─ README dedup fix     ║         ║  └─ Token tracking       ║          ║  └─ Manifest + install   ║
║  └─ License file         ║         ║  └─ SSE streaming        ║          ║                          ║
╚══════════════════════════╝         ║                          ║          ║  Phase 6: Hardening      ║
                                      ║  Phase 3: User System   ║          ║  └─ pytest + Playwright  ║
                                      ║  └─ Email + OAuth       ║          ║  └─ Security audit       ║
                                      ║  └─ API key management  ║          ║  └─ Performance tuning   ║
                                      ║  └─ Rate limit tiers    ║          ║  └─ Monitoring           ║
                                      ║  └─ Saved content       ║          ║                          ║
                                      ╚══════════════════════════╝          ║  Phase 7: Launch         ║
                                                                              ║  └─ Deploy + domain     ║
                                                                              ║  └─ Analytics           ║
                                                                              ║  └─ Feedback loop      ║
                                                                              ╚══════════════════════════╝
```

---

## RICE-Prioritized Feature Backlog

| Feature | Reach (users affected) | Impact (value) | Confidence | Effort (hours) | RICE Score | Phase |
|---|---|---|---|---|---|---|
| Fix .env + .gitignore (security) | All | Critical — prevents credential leak | 100% | 1 | 10,000 | P0 |
| SQLite persistence | All | High — stops data loss on restart | 95% | 20 | 4,750 | P1 |
| Multi-model AI fallback | All | High — ensures uptime | 85% | 25 | 3,400 | P2 |
| SSE streaming | All | Medium — improves UX | 80% | 16 | 2,000 | P2 |
| User accounts (email) | 100% of returning users | High — enables personalization | 90% | 30 | 3,000 | P3 |
| Quiz result tracking | 100% of quiz users | Medium — for progress metrics | 90% | 12 | 1,500 | P1 |
| FSRS spaced repetition | 60% of returning users | High — proven learning benefit | 75% | 35 | 1,286 | P4 |
| PWA offline mode | 40% of mobile users | Medium — critical for some | 80% | 25 | 800 | P5 |
| PDF export | 30% of users | Medium — requested feature | 85% | 15 | 850 | P4 |
| Anki export | 15% of power users | Medium — power user feature | 80% | 18 | 533 | P4 |
| Progress dashboard | 50% of returning users | Medium — engagement driver | 70% | 25 | 700 | P4 |
| API key management | 10% of dev users | Low — niche use case | 85% | 10 | 425 | P3 |
| Automated testing | All (indirect) | High — prevents regressions | 95% | 30 | 3,167 | P6 |
| CI/CD pipeline | All (indirect) | High — ensures quality | 95% | 8 | 2,375 | P0 |

**RICE Formula:** `(Reach × Impact × Confidence) / Effort`

---

## Phase 0: Foundation (Week 1)

### Objective
Establish project hygiene, fix security issues, set up development infrastructure, and remove existing technical debt before building new features.

### Success Criteria
- [ ] `.gitignore` prevents committing `.env`, `__pycache__/`, and other sensitive/transient files
- [ ] `.env` file has API keys removed from version control (rotate exposed keys)
- [ ] Flask static file serving loads assets correctly (fix `static_folder` path)
- [ ] GitHub Actions CI passes on every push
- [ ] README duplicate "Rate Limiting" section removed
- [ ] CHANGELOG.md created with v0.1.0 entry
- [ ] AGENTS.md updated to match actual project state
- [ ] LICENSE file added (MIT)

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 0.1 | **Security: Rotate exposed credentials** | The `.env` file contains a live `GEMINI_API_KEY`. Revoke it, then regenerate. Create `.env.example` with placeholder values. **Do this first.** | 0.5 |
| 0.2 | **Create `.gitignore`** | Ignore: `.env`, `__pycache__/`, `*.pyc`, `.DS_Store`, `*.db`, `venv/`, `.idea/`, `.vscode/` | 0.5 |
| 0.3 | **Create `.env.example`** | Template: `PORT=5000`, `FLASK_DEBUG=False`, `FLASK_SECRET_KEY=change-me`, `DATABASE_PATH=study.db` | 0.5 |
| 0.4 | **Fix static file path** | `app.py:13` uses `static_folder='../frontend'` but all static files are in the project root. Change to `static_folder='.'` or remove the arg and let Flask default to `static/`. | 1.0 |
| 0.5 | **Initialize Git repository** | `git init`, `git add -A`, `git commit -m "chore: initial commit — StudyAI MVP"`. Create `main` branch. | 0.5 |
| 0.6 | **Remove duplicate README section** | Lines 123–128 duplicate the Rate Limiting section. Consolidate into one. | 0.5 |
| 0.7 | **Create CHANGELOG.md** | Follow [Keep a Changelog](https://keepachangelog.com/) format. Initial entry: `v0.1.0 — MVP`. | 1.0 |
| 0.8 | **Add MIT LICENSE file** | Standard MIT license template with copyright for project owner. | 0.5 |
| 0.9 | **Update AGENTS.md** | Add CI/CD commands, testing instructions, and correct directory structure. Remove stale references. | 1.5 |
| 0.10 | **Set up GitHub Actions CI** | `.github/workflows/ci.yml`: Python lint (`flake8`), pip install, Flask smoke test (`curl /api/health`). | 2.0 |
| 0.11 | **Add `flake8` + `pytest` to requirements** | `requirements-dev.txt` for dev dependencies. Add to repo. | 0.5 |

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| GitHub account | Remote repo required | Already exists (Ravi's account) |
| Exposed API key | Must be revoked before public commit | Rotate immediately in Phase 0.1 |

### Effort: 9 engineer-hours

### Deliverables
- `.gitignore`, `.env.example`, `CHANGELOG.md`, `LICENSE`
- Fixed `app.py` static path
- `.github/workflows/ci.yml`
- Updated `AGENTS.md`, `README.md`

---

## Phase 1: Persistence (Weeks 2–3)

### Objective
Replace all ephemeral in-memory state with SQLite-backed persistence. Users' chat history, quiz results, and session data survive server restarts.

### Success Criteria
- [ ] SQLite database with WAL mode operational
- [ ] Chat conversation history persists across server restarts
- [ ] Quiz attempt results stored and retrievable by session
- [ ] Basic data migration system in place
- [ ] No breaking changes to existing API response formats

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 1.1 | **Create `db.py` module** | SQLite connection manager with WAL mode, connection pooling (single connection for this scale), and a `get_db()` context manager. | 4.0 |
| 1.2 | **Design and create schema** | Tables: `chat_sessions`, `chat_messages`, `quiz_attempts`, `quiz_results`, `saved_content`. Use the schema from PRD Section 6.5 as reference. | 3.0 |
| 1.3 | **Implement migration system** | Raw SQL migration files in `migrations/` directory with a `schema_version` table. Auto-run unapplied migrations on startup. | 3.0 |
| 1.4 | **Replace in-memory chat history** | Refactor `StudyAssistant.chat_assist()` to read/write from `chat_messages` table. Keep in-memory cache for active sessions. | 4.0 |
| 1.5 | **Add quiz result tracking** | New endpoint or side-effect on `/api/quiz`: store attempted answers, score, and question data. | 3.0 |
| 1.6 | **Session management** | Generate session tokens, store in `sessions` table, allow resuming previous session from a token. | 3.0 |
| 1.7 | **Add chat history API endpoint** | `GET /api/chat/history?session_id=X` — returns paginated chat history. | 2.0 |
| 1.8 | **Frontend: session restore on page load** | Check for active session token in `localStorage`. If found, restore chat history from API. | 3.0 |
| 1.9 | **Testing** | Write `pytest` tests with SQLite in-memory database (`:memory:`). Test CRUD for all new DB operations. | 4.0 |

### Schema (Initial)

```sql
CREATE TABLE schema_version (
    version INTEGER PRIMARY KEY,
    applied_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    name TEXT NOT NULL
);

CREATE TABLE chat_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT DEFAULT 'Untitled Session',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    num_questions INTEGER NOT NULL,
    score INTEGER,
    total_questions INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| Phase 0 complete | Must have Git and CI before altering core logic | Phase 0 is only 1 week |
| SQLite file location | Must be configurable and gitignored | Default: `data/study.db`; config via `DATABASE_PATH` env var |
| Migration conflicts | Concurrent schema changes | Single-developer project; use sequential version numbers |

### Effort: 29 engineer-hours (spread over 2 weeks)

### Deliverables
- `study/db.py` — database connection manager
- `migrations/001_initial_schema.sql` — baseline schema
- Refactored `StudyAssistant.chat_assist()` with DB persistence
- Quiz result storage (side-effect on existing endpoints)
- `GET /api/chat/history` endpoint
- Frontend session restore

---

## Phase 2: Enhanced AI (Weeks 4–5)

### Objective
Improve AI reliability, responsiveness, and observability. Replace the single-provider model with a fallback chain, add response streaming, and track usage.

### Success Criteria
- [ ] AI provider abstraction layer with pluggable backends
- [ ] Fallback chain works: Puter.com → Ollama (local) → Mock (dev)
- [ ] Response streaming via Server-Sent Events (SSE) on chat and explain endpoints
- [ ] Request-level caching (same topic = cached response for 1 hour)
- [ ] Token usage tracking and cost estimation
- [ ] Graceful degradation UI for streaming (typing indicator uses SSE instead of polling)

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 2.1 | **Create AI provider abstraction** | `BaseAIProvider` abstract class with `generate_text()` and `generate_image()`. Implement `PuterProvider`, `OllamaProvider`, `MockProvider`. | 5.0 |
| 2.2 | **Implement fallback chain** | `FallbackAIProvider` class: try primary, catch exceptions, try next, up to 3 retries with exponential backoff. | 4.0 |
| 2.3 | **Add Ollama provider** | Support for locally running Ollama with configurable model name (`OLLAMA_MODEL=llama3.2`). | 3.0 |
| 2.4 | **Add Mock provider** | Returns canned responses for development/testing without API calls. | 1.5 |
| 2.5 | **Implement SSE streaming** | Add `stream=True` parameter to endpoints. Use Flask `Response` with `text/event-stream` content type. Implement for chat and explain. | 6.0 |
| 2.6 | **Frontend: SSE consumer** | Replace `fetch()` with `EventSource` for streaming endpoints. Update typing indicator to show partial tokens. | 4.0 |
| 2.7 | **Request caching** | Add simple in-memory cache (or SQLite-backed) with TTL. Cache key = `{endpoint}:{hashed_payload}`. Cache duration: 1 hour. | 3.0 |
| 2.8 | **Token usage tracking** | Log tokens per request (approximate via `len(prompt.split()) * 1.3`). Store in `usage_log` table. | 2.5 |
| 2.9 | **Provider health endpoint** | `GET /api/v1/providers/status` — returns health status of each configured AI provider. | 1.5 |
| 2.10 | **Testing** | Unit tests for each provider implementation. Integration test for fallback chain. | 4.0 |

### Provider Architecture

```
Request
   │
   ▼
┌─────────────────────────────┐
│   Router / Fallback Chain    │
│                             │
│   Try: PuterProvider ──────►│─── Success? → Return
│   (primary, 30s timeout)    │
│         │ fail              │
│         ▼                   │
│   Try: OllamaProvider ─────►│─── Success? → Return
│   (local, 60s timeout)      │
│         │ fail              │
│         ▼                   │
│   Try: MockProvider ───────►│─── Always succeeds
│   (instant)                 │
└─────────────────────────────┘
```

### SSE Event Format

```text
event: token
data: {"token": "photosynthesis", "index": 0}

event: token
data: {"token": " is", "index": 1}

event: done
data: {"total_tokens": 142, "cached": false}
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| Ollama installation | Local AI model — not available on all machines | Detect presence; skip gracefully if missing |
| Browser SSE support | All modern browsers support EventSource | Polyfill not needed; degrade to non-streaming fallback |
| SSE + rate limiting | Rate limit decorator blocks streaming | Apply rate limit at connection start only; count entire stream as 1 request |

### Effort: 34.5 engineer-hours (spread over 2 weeks)

### Deliverables
- `study/providers/` — provider abstraction package
- SSE streaming on chat and explain endpoints
- In-memory request cache
- Token usage tracking in database
- Provider health dashboard endpoint

---

## Phase 3: User System (Weeks 6–7)

### Objective
Add user accounts, authentication, API key management, and personalized content saving. Lay the groundwork for tiered access and user-specific analytics.

### Success Criteria
- [ ] Email-based sign-up with verification flow
- [ ] Google OAuth login (Supabase Auth or custom)
- [ ] Session tokens with refresh mechanism
- [ ] Rate limit tiers: anonymous (20/min) vs authenticated (60/min)
- [ ] API key generation and management page
- [ ] "Saved Content" library (explanations, quizzes, images)
- [ ] Passwordless login option (magic link)

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 3.1 | **User model and auth endpoints** | `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`. JWT-based sessions. | 6.0 |
| 3.2 | **Google OAuth integration** | Use `Authlib` or Supabase Auth for Google login. Store provider + provider_id in users table. | 4.0 |
| 3.3 | **Passwordless magic link** | `POST /api/v1/auth/magic-link` — sends email with one-time token. Verify on click. | 3.0 |
| 3.4 | **Rate limit tier system** | Refactor `check_rate_limit()` to check user tier. Anonymous: 20/min. Authenticated: 60/min. | 2.0 |
| 3.5 | **API key management** | `POST /api/v1/keys/generate`, `GET /api/v1/keys`, `DELETE /api/v1/keys/:id`. Key format: `sk_study_<random>`. | 4.0 |
| 3.6 | **API key auth for programmatic access** | Check `Authorization: Bearer` header with a valid API key. Rate limit by key, not IP, when present. | 2.0 |
| 3.7 | **Saved content CRUD** | `POST /api/v1/content/save`, `GET /api/v1/content`, `DELETE /api/v1/content/:id`. Store any AI output as saved. | 3.0 |
| 3.8 | **Frontend: Auth UI** | Sign-up/login modal, "My Account" dropdown, profile page with API keys table. | 6.0 |
| 3.9 | **Frontend: Library page** | Grid of saved content with search, filter by type (explanation/quiz/image), delete action. | 5.0 |
| 3.10 | **Email verification** | Use SendGrid / Mailgun free tier for verification emails + magic links. | 3.0 |
| 3.11 | **Testing** | Auth flow end-to-end tests (signup → verify → login → access protected endpoint). | 4.0 |

### User Schema Additions

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    auth_providers TEXT DEFAULT '[]',  -- JSON array: ["email", "google"]
    password_hash TEXT,                 -- NULL if Google-only account
    email_verified BOOLEAN DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMPTZ,
    preferences TEXT DEFAULT '{"theme":"light","language":"en"}'
);

CREATE TABLE api_keys (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_hash TEXT NOT NULL,       -- Store SHA-256 hash, never raw key
    prefix TEXT NOT NULL,         -- First 8 chars for identification (e.g., "sk_stu_a1b2")
    name TEXT DEFAULT 'Default Key',
    scopes TEXT DEFAULT '["read","write"]',
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    revoked BOOLEAN DEFAULT 0
);

CREATE TABLE saved_content (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_type TEXT NOT NULL CHECK (content_type IN ('explanation','quiz','summary','image')),
    title TEXT NOT NULL,
    data TEXT NOT NULL,           -- JSON blob
    tags TEXT DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| Email service | Need SMTP or API for verification emails | Mailgun free tier (5,000 emails/month); SendGrid equivalent |
| Supabase/BaaS decision | Build auth vs integrate | Start with custom JWT; migrate to Supabase if OAuth scope grows |
| Password security | Must hash passwords securely | Use `bcrypt` (via `flask-bcrypt` or `passlib`) |
| Session token security | JWTs with refresh rotation | Access token: 15 min expiry; Refresh token: 7 days with rotation |

### Effort: 42 engineer-hours (spread over 2 weeks)

### Deliverables
- `study/auth.py` — authentication module
- Auth endpoints (signup, login, logout, magic link, OAuth)
- API key CRUD endpoints
- Rate limit tiers by user role
- Frontend auth UI (modals, profile page)
- Library page for saved content

---

## Phase 4: Learning Tools (Weeks 8–10)

### Objective
Build the features that make StudyAI a genuine learning platform: spaced repetition, export capabilities, progress tracking, and study guide generation.

### Success Criteria
- [ ] FSRS-5 spaced repetition algorithm integrated
- [ ] Users can review due items with feedback (Again/Good/Easy)
- [ ] Anki APKG export works with tags and media
- [ ] PDF study guide generation (combine saved content into a document)
- [ ] Progress dashboard shows: study streak, cards reviewed, retention rate, time spent
- [ ] Weekly email summary of study activity (opt-in)

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 4.1 | **Implement FSRS-5 algorithm** | Port the FSRS-5 reference implementation to Python. Core functions: `next_review(stability, difficulty, elapsed_days, rating)`. | 6.0 |
| 4.2 | **Review schedule database** | Tables: `review_schedule`, `review_log`. Track due dates, stability, difficulty per content item. | 2.0 |
| 4.3 | **Review UI** | Flashcard-style review interface: show question/content, rate answer (Again/Hard/Good/Easy). | 5.0 |
| 4.4 | **Spaced repetition API** | `GET /api/v1/review/due` (return items due for review), `POST /api/v1/review/rate` (record rating). | 3.0 |
| 4.5 | **Anki export (APKG)** | Generate `.apkg` files using `genanki` library. Include question/answer pairs, tags, and optional images. | 5.0 |
| 4.6 | **PDF study guide generation** | Use `WeasyPrint` or `ReportLab` to render saved content as a formatted PDF. Include table of contents. | 5.0 |
| 4.7 | **Progress dashboard** | Stats endpoint: total reviews, current streak, retention rate, cards learned. Frontend dashboard with charts. | 6.0 |
| 4.8 | **Weekly email summary** | Cron job (or Celery beat): aggregate weekly stats, send via Mailgun with review reminder. | 3.0 |
| 4.9 | **Export endpoints** | `GET /api/v1/export/anki/:content_id`, `GET /api/v1/export/pdf/:content_id`. | 2.0 |
| 4.10 | **Testing** | FSRS correctness tests (compare with reference implementation). Anki APKG validation. | 4.0 |

### FSRS-5 Integration

```python
# Simplified FSRS-5 interface
class FSRS:
    """Free Spaced Repetition Scheduler v5"""

    # Default parameters (from FSRS-5 paper)
    PARAMS = {
        "w": [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61]
    }

    RATING_AGAIN = 1   # Complete blackout
    RATING_HARD = 2    # Correct but difficult
    RATING_GOOD = 3    # Correct with effort
    RATING_EASY = 4    # Correct effortlessly

    def next_review(self, stability: float, difficulty: float,
                    elapsed_days: int, rating: int) -> dict:
        """Return {stability, difficulty, scheduled_days, due_at}"""
        ...

    def initial_stability(self, rating: int) -> float:
        ...

    def initial_difficulty(self, rating: int) -> float:
        ...
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| `genanki` library | For APKG file generation | Add to `requirements.txt`; has pure-Python implementation |
| `WeasyPrint` | For PDF generation | System dependency (`libpango`); document in setup guide; offer fallback via `pdfkit` |
| FSRS parameter tuning | Default params may need calibration | Use FSRS-5 reference params; add user-specific parameter optimization later |
| Background jobs | PDF/Anki generation can be slow | Use Celery with Redis broker; show "generating" state with download link when ready |

### Effort: 41 engineer-hours (spread over 3 weeks)

### Deliverables
- `study/srs.py` — FSRS-5 implementation
- Review API endpoints + frontend interface
- Anki APKG export functionality
- PDF study guide generation
- Progress dashboard with charts
- Weekly email summary system

---

## Phase 5: PWA & Mobile (Weeks 11–12)

### Objective
Make StudyAI installable, offline-capable, and touch-friendly. Reach the PWA checklist for Lighthouse >90.

### Success Criteria
- [ ] Service worker caches static assets (HTML, CSS, JS, fonts, icons)
- [ ] Offline fallback page shown when network unavailable
- [ ] Web App Manifest with icons, theme color, display: standalone
- [ ] "Add to Home Screen" prompt on mobile
- [ ] Touch targets ≥ 48×48px on all interactive elements
- [ ] Offline-capable review queue (sync on reconnect)
- [ ] Lighthouse PWA audit score ≥ 90

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 5.1 | **Create Web App Manifest** | `manifest.json` with name, short_name, icons (192px, 512px), theme_color, background_color, display: standalone. | 1.5 |
| 5.2 | **Generate PWA icons** | Create SVG-based icons and generate PNGs at required sizes. Add to `static/icons/`. | 2.0 |
| 5.3 | **Service worker with Workbox** | Use Workbox webpack plugin (or precache-manifest). Cache strategy: StaleWhileRevalidate for API calls, CacheFirst for static assets. | 4.0 |
| 5.4 | **Offline fallback page** | Create `offline.html` that shows cached content and explains limited functionality. | 2.0 |
| 5.5 | **Offline review queue** | Use IndexedDB to queue review ratings when offline. Sync to server when connection restores. | 5.0 |
| 5.6 | **Install prompt** | Listen for `beforeinstallprompt` event. Show "Install StudyAI" banner. | 1.5 |
| 5.7 | **Touch optimization audit** | Audit all interactive elements for minimum 48×48px touch targets. Fix any undersized buttons/links. | 2.0 |
| 5.8 | **Responsive improvements** | Test on 320px, 375px, 414px, 768px widths. Fix overflow, text cutoff, menu behavior. | 3.0 |
| 5.9 | **Network status indicator** | Show online/offline badge in header. Disable API-dependent features when offline. | 2.0 |
| 5.10 | **Testing** | Lighthouse PWA audit. Manual offline testing with DevTools > Network > Offline. | 3.0 |

### PWA Checklist

```markdown
- [ ] Site is served over HTTPS (or localhost for development)
- [ ] Pages are responsive on mobile and tablet viewports
- [ ] All app URLs load while offline (service worker returns cached content)
- [ ] Metadata provided for Add to Home Screen (manifest.json)
- [ ] First load fast even on 3G (under 5s Time to Interactive)
- [ ] Site works cross-browser (Chrome, Firefox, Safari, Edge)
- [ ] Page transitions don't feel like they block on the network
- [ ] Each page has a URL that can be shared
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| HTTPS requirement | Service workers require HTTPS | Use localhost for dev; Railway/Render provides HTTPS in prod |
| Safari PWA limitations | No `beforeinstallprompt` on iOS | Still provides manifest-based install; document manual steps |
| IndexedDB API | Complex async API compared to localStorage | Use `idb-keyval` wrapper library for simpler API |

### Effort: 26 engineer-hours (spread over 2 weeks)

### Deliverables
- `static/manifest.json`
- `static/icons/` — PWA icons
- `sw.js` — service worker with Workbox
- `offline.html` — offline fallback
- IndexedDB offline review queue
- Touch-optimized UI

---

## Phase 6: Production Hardening (Weeks 13–14)

### Objective
Make the application production-ready: automated tests, security hardening, performance optimization, and observability.

### Success Criteria
- [ ] pytest test suite with >75% code coverage (backend)
- [ ] Playwright E2E tests for all 6 feature flows
- [ ] Security audit: no XSS, CSRF, or SQL injection vectors
- [ ] Content-Security-Policy headers applied
- [ ] Lighthouse score ≥ 90 in all categories
- [ ] Structured JSON logging in production
- [ ] Sentry error tracking integrated (both frontend and backend)
- [ ] Rate limiting works correctly in multi-worker deployment

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 6.1 | **pytest test suite — unit tests** | Test `StudyAssistant` methods, validation functions, `_format_response`, sanitize logic. | 5.0 |
| 6.2 | **pytest test suite — API tests** | Flask test client tests for all endpoints: success cases, validation errors, rate limit, timeout simulation. | 4.0 |
| 6.3 | **Playwright E2E tests** | Test all user flows: explain → quiz → summarize → chat → image. Test error states: no input, rate limit. | 6.0 |
| 6.4 | **Content-Security-Policy** | Add CSP headers via Flask middleware. Allowed: self, Font Awesome CDN, Google Fonts, Puter.com API. | 2.0 |
| 6.5 | **Security audit** | Manual review: SQL injection in query parameters, XSS in AI output, CSRF on auth endpoints, rate limit bypass. | 4.0 |
| 6.6 | **Structured logging** | Replace `print()` and Flask default logs with `structlog`. JSON output with request_id, user_id, latency. | 3.0 |
| 6.7 | **Sentry integration** | `sentry-sdk` on backend, `@sentry/browser` on frontend. Capture unhandled errors and API failures. | 2.0 |
| 6.8 | **Performance profiling** | Profile slow endpoints with `cProfile`. Optimize hot paths: prompt construction, JSON parsing. | 3.0 |
| 6.9 | **Database query optimization** | Add indexes on frequently queried columns. Query plan review for slow paths. | 2.0 |
| 6.10 | **Multi-worker rate limiting** | Replace in-memory rate limiter with SQLite-backed or Redis-backed implementation for gunicorn compatibility. | 3.0 |
| 6.11 | **CI/CD: testing pipeline** | GitHub Actions runs pytest + Playwright on every PR. Block merge on test failure. | 2.0 |

### CSP Policy

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' https://cdnjs.cloudflare.com https://kit.fontawesome.com;
  style-src 'self' https://cdnjs.cloudflare.com https://fonts.googleapis.com;
  font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com;
  img-src 'self' https://api.puter.com data:;
  connect-src 'self' https://api.puter.com;
  frame-ancestors 'none';
  form-action 'self';
```

### Sentry Configuration

```python
# app.py
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn=os.environ.get("SENTRY_DSN"),
    integrations=[FlaskIntegration()],
    traces_sample_rate=0.1,       # Sample 10% of transactions
    environment=os.environ.get("FLASK_ENV", "development"),
    release=f"studyai@{__version__}",
)
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| Playwright browsers | `playwright install` downloads browser binaries | Add to CI setup step; ~200MB download |
| Sentry DSN | Required for error tracking | Free tier (5,000 events/month); create DSN during setup |
| Multi-worker DB contention | SQLite writes from multiple processes | Use WAL mode; consider switching to PostgreSQL for multi-worker |

### Effort: 36 engineer-hours (spread over 2 weeks)

### Deliverables
- `tests/test_api.py`, `tests/test_assistant.py`, `tests/test_db.py`
- `e2e/` — Playwright test suite
- CSP headers middleware
- Sentry integration (frontend + backend)
- Performance-optimized endpoints
- Redis-backed rate limiter (alternative to SQLite)

---

## Phase 7: Launch (Weeks 15–16)

### Objective
Deploy to production, set up monitoring, prepare marketing materials, and establish the user feedback loop.

### Success Criteria
- [ ] Application deployed to production domain (studyai.example.com)
- [ ] HTTPS configured with auto-renewing certificate
- [ ] Custom domain with Cloudflare DNS and CDN
- [ ] Analytics (Plausible or Umami) collecting visitor data
- [ ] Feedback widget (Canny or GitHub Issues) active
- [ ] Status page (status.studyai.example.com) with uptime monitoring
- [ ] "First Run" tutorial for new users
- [ ] Product Hunt launch page prepared
- [ ] SEO: meta tags, sitemap.xml, robots.txt, Open Graph images

### Task Breakdown

| # | Task | Details | Effort (hrs) |
|---|---|---|---|
| 7.1 | **Production deployment** | Deploy to Railway / Fly.io / Render. Configure environment variables, domain, auto-deploy from `main` branch. | 3.0 |
| 7.2 | **Domain setup** | Purchase domain, configure Cloudflare DNS, set up SSL/TLS certificate (auto via Cloudflare). | 2.0 |
| 7.3 | **CDN configuration** | Cloudflare CDN for static assets. Cache rules for CSS/JS/fonts (1 year), HTML (no cache). | 1.5 |
| 7.4 | **Analytics setup** | Integrate Plausible (self-hosted) or Umami. Privacy-friendly, no cookie banner needed. | 2.0 |
| 7.5 | **Feedback widget** | Add Canny board or GitHub Issues link. Style feedback button in bottom-right corner. | 2.0 |
| 7.6 | **Status page** | Set up Upptime (GitHub-based) or betteruptime.com free tier. Monitor /api/health every 5 minutes. | 2.0 |
| 7.7 | **First-run tutorial** | Modal or step-through for first visit: highlight key features, suggest a topic. | 3.0 |
| 7.8 | **SEO setup** | Meta description, Open Graph tags, Twitter cards, `sitemap.xml`, `robots.txt`. | 2.0 |
| 7.9 | **Marketing page** | `/about` page with feature showcase, screenshots, testimonials placeholder. | 3.0 |
| 7.10 | **Launch checklist** | Test all flows on production. Verify Sentry captures errors. Check mobile + desktop. | 3.0 |
| 7.11 | **Go-to-market materials** | Product Hunt listing, Hacker News "Show HN" post, Reddit posts (r/SideProject, r/webdev). | 4.0 |

### Deployment Architecture (Production)

```
                          ┌─────────────────────┐
                          │   Cloudflare DNS     │
                          │   studyai.com        │
                          └──────────┬──────────┘
                                     │
                          ┌──────────▼──────────┐
                          │  Cloudflare CDN      │
                          │  (Static cache)      │
                          └──────────┬──────────┘
                                     │
                          ┌──────────▼──────────┐
                          │   Railway / Fly.io   │
                          │   ┌──────────────┐  │
                          │   │  gunicorn x4  │  │
                          │   │  (Flask app)  │  │
                          │   └──────────────┘  │
                          │   ┌──────────────┐  │
                          │   │  Celery       │  │
                          │   │  (PDF/Anki)   │  │
                          │   └──────────────┘  │
                          └──────────┬──────────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                 │
         ┌──────────▼──────┐  ┌─────▼───────┐  ┌─────▼──────┐
         │  SQLite/Postgres │  │   Redis     │  │  Sentry    │
         │  (Database)      │  │  (Cache+Q)  │  │  (Errors)  │
         └─────────────────┘  └─────────────┘  └────────────┘
```

### Dependencies & Risks
| Dependency | Description | Mitigation |
|---|---|---|
| Payment for hosting | Railway/Fly.io free tier may be insufficient | Start on free tier; monitoring alerts for usage limits |
| DNS propagation | Domain changes take 24-48h | Set up domain 1 week before launch |
| Load spike on launch | HN/PH traffic surge | Auto-scaling on Railway; rate limits protect backend |
| Email deliverability | Verification emails may land in spam | SPF/DKIM setup for custom domain |

### Effort: 27.5 engineer-hours (spread over 2 weeks)

### Deliverables
- Production deployment with HTTPS
- Custom domain + CDN
- Analytics (Plausible/Umami)
- Feedback widget + status page
- SEO meta tags + sitemap
- Marketing materials for launch
- First-run tutorial

---

## Milestone Summary

| Phase | Duration | Effort (hrs) | Key Deliverables | Business Value |
|---|---|---|---|---|
| **P0: Foundation** | Week 1 | 9 | Git, CI/CD, .gitignore, license | Security + dev velocity |
| **P1: Persistence** | Weeks 2–3 | 29 | SQLite, chat history, quiz tracking | Data durability |
| **P2: Enhanced AI** | Weeks 4–5 | 35 | Multi-model fallback, SSE streaming | Reliability + UX |
| **P3: User System** | Weeks 6–7 | 42 | Auth, API keys, saved content | Personalization |
| **P4: Learning Tools** | Weeks 8–10 | 41 | FSRS, Anki/PDF export, dashboard | Core learning value |
| **P5: PWA & Mobile** | Weeks 11–12 | 26 | Service worker, offline, touch | Accessibility |
| **P6: Hardening** | Weeks 13–14 | 36 | Tests, security, monitoring | Production readiness |
| **P7: Launch** | Weeks 15–16 | 28 | Deploy, analytics, marketing | User acquisition |
| **Total** | **16 weeks** | **~246 hrs** | — | — |

**Note:** Effort estimates assume a single developer working ~20 hours/week on this project alongside other responsibilities. Actual calendar time may vary based on focus and priority shifts.

---

## Risk Register

| Risk | Probability | Impact | Phase | Mitigation |
|---|---|---|---|---|
| Puter.com API deprecation | Medium | Critical | P2 | Abstract provider layer; add fallback chain |
| SQLite concurrency limits | Low | Medium | P1 | WAL mode; single-writer pattern; document migration path to PostgreSQL |
| FSRS algorithm complexity | Medium | Medium | P4 | Use reference Python implementation; test against known test vectors |
| Scope creep (gold-plating) | High | Medium | All | Strict adherence to PRD; defer nice-to-haves to "Later" column |
| User adoption below targets | Medium | High | P7 | Launch marketing across 4 channels; iterate based on feedback |
| Email deliverability issues | Medium | Medium | P3 | Use established provider (Mailgun); configure SPF/DKIM |
| PWA offline complexity | Medium | Low | P5 | Start with simple cache-first strategy; add IndexedDB sync later |
| OAuth integration complexity | Medium | Medium | P3 | Use Supabase Auth or Authlib to reduce implementation risk |

---

## Appendix: Quick Wins (Can Be Done Any Time)

These tasks are standalone improvements that can be picked up in a spare hour:

- [ ] Add `aria-label` to icon-only buttons (theme-toggle, send-btn, menu-toggle)
- [ ] Add `role="alert"` to error toasts for screen readers
- [ ] Add `loading="lazy"` to all images in generated content
- [ ] Add keyboard event listeners to quiz options (Enter/Space to select)
- [ ] Add `favicon.ico` (SVG-based)
- [ ] Add HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`)
- [ ] Add `.editorconfig` for consistent formatting
- [ ] Add `pre-commit` hooks (auto-lint, auto-format)
- [ ] Add database indexing for `chat_messages.created_at` and `saved_content.user_id`

---

> **Document Maintainer:** Ravi  
> **Next Review:** After Phase 1 completion (Week 3)  
> **Changelog:** See [CHANGELOG.md](../CHANGELOG.md)
