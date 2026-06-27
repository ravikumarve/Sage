# StudyAI — Software Architecture Document

**Version:** 1.0  
**Date:** 2026-06-27  
**Status:** Active Development

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [C4 Model — Context & Container Diagrams](#2-c4-model)
3. [Architecture Style & Pattern](#3-architecture-style--pattern)
4. [Backend Architecture](#4-backend-architecture)
5. [Frontend Architecture](#5-frontend-architecture)
6. [Data Flow](#6-data-flow)
7. [Security Architecture](#7-security-architecture)
8. [Quality Attributes](#8-quality-attributes)
9. [Architecture Decision Records](#9-architecture-decision-records)
10. [Trade-off Analysis](#10-trade-off-analysis)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Future Roadmap](#12-future-roadmap)

---

## 1. System Overview

StudyAI is a single-page web application that uses a free AI provider (Puter.com) to deliver four core study utilities: concept explanation, quiz generation, note summarization, interactive chat, and educational image generation.

### 1.1 Purpose

Provide students and self-learners with a zero-cost, zero-configuration AI study companion that works immediately in any modern browser — no sign-up, no API keys, no database required.

### 1.2 Stakeholder Concerns

| Concern | Priority | Mitigation |
|---------|----------|------------|
| Cost | Critical | Free AI provider (Puter.com) + vanilla stack |
| Startup time | High | Zero dependencies beyond Python stdlib + Flask |
| Data privacy | Medium | No persistence of user content (in-memory only) |
| Uptime reliability | Medium | Graceful degradation on AI provider failure |
| Mobile access | Medium | Responsive CSS with touch targets |

---

## 2. C4 Model

### 2.1 System Context (Level 1)

```
+------------------------------------------------------------------+
|                         StudyAI System                            |
|                                                                   |
|    +-------------------+       +-------------------------+        |
|    |                   |       |                         |        |
|    |    Student        +------>+    StudyAI Web App      |        |
|    |    (User)         |       |    (Flask + Vanilla JS) |        |
|    |                   |       |                         |        |
|    +-------------------+       +----------+--------------+        |
|                                           |                       |
|                                           | HTTPS                 |
|                                           v                       |
|                                  +--------+----------+            |
|                                  |                   |            |
|                                  |  Puter.com AI API |            |
|                                  |  (Free Tier)      |            |
|                                  |                   |            |
|                                  +-------------------+            |
+------------------------------------------------------------------+
```

### 2.2 Container Diagram (Level 2)

```
+-----------------------------------------------------------------------------+
|                          StudyAI Architecture                                |
|                                                                             |
|  +-------------------+     +-----------------------+     +----------------+ |
|  |                   |     |                       |     |                | |
|  |   Browser         +---->+  Flask Web Server     +---->+  Puter.com    | |
|  |   (Chrome/Firefox)|     |  (Python 3 + Flask)   |     |  AI API       | |
|  |                   |     |                       |     |  (chat/image) | |
|  |   - index.html    |     |                       |     |                | |
|  |   - script.js     |     |  /api/explain         |     +----------------+ |
|  |   - style.css     |     |  /api/quiz            |                        |
|  |                   |     |  /api/summarize       |     +----------------+ |
|  |   - localStorage  |     |  /api/chat            |     |  In-Memory    | |
|  |   (theme, chat)   |     |  /api/generate_image  |     |  State        | |
|  |                   |     |  /api/health          |     |                | |
|  +-------------------+     |                       |     |  - rate_limit  | |
|                             |  +-----------------+ |     |    timestamps  | |
|                             |  | StudyAssistant  | |     |  - chat history| |
|                             |  | (Business Logic)| |     |  - session data| |
|                             |  +-----------------+ |     +----------------+ |
|                             +-----------------------+                        |
+-----------------------------------------------------------------------------+
```

### 2.3 Component Diagram (Level 3)

```
+---------------------------+     +----------------------------+
|       Flask App           |     |     Browser (Client)        |
|                           |     |                            |
|  +---------------------+  |     |  +----------------------+  |
|  | Route Layer          |  |     |  | DOM                  |  |
|  |                      |  |     |  |  - hero section     |  |
|  | /api/explain         |  |     |  |  - explain card     |  |
|  | /api/quiz            |  |     |  |  - quiz card        |  |
|  | /api/summarize       |  |     |  |  - summarize card   |  |
|  | /api/chat            |  |     |  |  - chat widget      |  |
|  | /api/generate_image  |  |     |  |  - image generator  |  |
|  | /api/health          |  |     |  |  - footer           |  |
|  | / (static file)      |  |     |  +----------------------+  |
|  +----------+-----------+  |     |                            |
|             |              |     |  +----------------------+  |
|             v              |     |  | script.js (App Logic)|  |
|  +---------------------+  |     |  |                      |  |
|  | @rate_limit          |  |     |  | makeApiCall()       |  |
|  | (Decorator)          |  |     |  | handleExplain()     |  |
|  +----------+-----------+  |     |  | handleQuiz()        |  |
|             |              |     |  | handleSummarize()   |  |
|             v              |     |  | handleChat()        |  |
|  +---------------------+  |     |  | handleImageGen()    |  |
|  | StudyAssistant       |  |     |  | displayQuiz()       |  |
|  | (BLL)                |  |     |  | addChatMessage()    |  |
|  |                      |  |     |  | escapeHtml()        |  |
|  | +call_puter_ai()     |  |     |  +----------------------+  |
|  | +explain_concept()   |  |     |                            |
|  | +generate_quiz()     |  |     |  +----------------------+  |
|  | +summarize_notes()   |  |     |  | localStorage          |  |
|  | +chat_assist()       |  |     |  |  - chatHistory       |  |
|  | +generate_image()    |  |     |  |  - theme             |  |
|  | +_format_response()  |  |     |  +----------------------+  |
|  +---------------------+  |     |                            |
|                           |     |  +----------------------+  |
|  +---------------------+  |     |  | CSS (style.css)      |  |
|  | Validation Layer     |  |     |  |  - CSS variables    |  |
|  |                      |  |     |  |  - light/dark theme |  |
|  | validate_topic()     |  |     |  |  - responsive grid  |  |
|  | validate_notes()     |  |     |  |  - animations       |  |
|  | sanitize_html()      |  |     |  +----------------------+  |
|  +---------------------+  |     |                            |
|                           |     +----------------------------+
+---------------------------+
```

---

## 3. Architecture Style & Pattern

### 3.1 Pattern: Modular Monolith

StudyAI uses a **modular monolith** architecture within a single Flask process. The `StudyAssistant` class encapsulates all business logic, while Flask route handlers act as a thin HTTP adapter layer.

```
Architecture Diagram:

  HTTP Request
      |
      v
  [Flask Routes]           -- Adapter layer (controllers)
      |
      v
  [@rate_limit]            -- Cross-cutting concern (decorator)
      |
      v
  [StudyAssistant]         -- Business logic (domain)
      |
      v
  [requests library]       -- External AI provider gateway
```

**Why monolith for this project:**
- Single developer, single responsibility
- Zero infrastructure overhead (no container orchestration)
- Deployment = `python app.py`
- All endpoints share the same rate-limiting state and conversation history
- No team coordination boundaries needed

### 3.2 Layer Responsibilities

| Layer | File | Responsibility |
|-------|------|----------------|
| HTTP/Serving | `app.py:316-318` | Serve `index.html` as static file |
| Routing | `app.py:320-426` | Endpoint definitions, payload extraction, response JSON |
| Middleware | `app.py:59-74` | Rate-limit decorator applied to all `/api/*` POST routes |
| Validation | `app.py:29-31, 77-94` | Input sanitization (bleach) + length/type checks |
| Business Logic | `app.py:97-311` | `StudyAssistant` class with all AI interaction methods |
| AI Gateway | `app.py:101-132` | HTTP calls to Puter.com REST APIs |

### 3.3 Architectural Principle: Convention over Configuration

The system follows Flask's default conventions with minimal overrides:
- Route registration via `@app.route` decorator (no blueprint separation — single file)
- Static file serving via `static_folder='../frontend'`
- Environment-based configuration via `os.environ.get()` with safe defaults

---

## 4. Backend Architecture

### 4.1 Service Decomposition

The backend is decomposed along functional boundaries within a single class:

```
StudyAssistant (app.py:97)
├── call_puter_ai()          -- Generic AI text endpoint
├── explain_concept()        -- Explain endpoint BLL
├── generate_quiz()          -- Quiz endpoint BLL (includes JSON parsing)
├── summarize_notes()        -- Summarize endpoint BLL
├── chat_assist()            -- Chat endpoint BLL (with conversation history)
├── generate_image()         -- Image generation BLL (separate API URL)
└── _format_response()       -- HTML formatting + sanitization
```

### 4.2 API Architecture

**Style:** REST-like RPC over HTTP POST
**Content Type:** `application/json`
**Auth:** None (public API)

#### 4.2.1 Endpoint Specifications

| Endpoint | Method | Request Body | Response | Error Codes |
|----------|--------|-------------|----------|-------------|
| `/api/health` | GET | — | `{success, status, service, ai_provider}` | — |
| `/api/explain` | POST | `{topic: str, level: str}` | `{success, explanation, formatted}` | 400, 429 |
| `/api/quiz` | POST | `{topic: str, num_questions: int, difficulty: str}` | `{success, quiz: {topic, questions[]}}` | 400, 429 |
| `/api/summarize` | POST | `{notes: str}` | `{success, summary, formatted}` | 400, 429 |
| `/api/chat` | POST | `{message: str, user_id: str}` | `{success, response, formatted}` | 400, 429 |
| `/api/generate_image` | POST | `{prompt: str}` | `{success, image_url}` | 400, 429 |

#### 4.2.2 Response Envelope

All responses follow a consistent JSON envelope:

```jsonc
// Success
{ "success": true, "data_field": "..." }

// Error
{ "success": false, "error": "User-friendly message" }

// Rate Limited (HTTP 429)
{
  "success": false,
  "error": "Please wait 45 seconds.",
  "retry_after": 45,
  "rate_limited": true
}
```

#### 4.2.3 Input Validation Rules

```
topic:        str, 2-200 chars, trimmed
notes:        str, 10-1500 chars (auto-truncated at 1500)
message:      str, 1-1000 chars
num_questions: int, clamped to 1-10
level:        enum ['beginner', 'intermediate', 'advanced']
difficulty:   enum ['easy', 'medium', 'hard']
```

### 4.3 Data Patterns

#### 4.3.1 Current State (In-Memory Only)

| Data | Structure | Scope | Lifetime |
|------|-----------|-------|----------|
| Rate limit timestamps | `defaultdict[list[datetime]]` | Per IP address | Server process lifetime |
| Conversation history | `dict[str, list[dict]]` | Per generated `user_id` | Server process lifetime |
| Theme preference | `localStorage` (browser) | Per browser | Permanent (until cleared) |
| Chat history (UI) | `localStorage` (browser) | Per browser (last 50 msgs) | Permanent (until cleared) |

#### 4.3.2 Data Flow Diagram (Request Lifecycle)

```
User Action (click / submit)
    |
    v
JavaScript: makeApiCall()
    |
    |  fetch(API_BASE_URL + endpoint, { method: 'POST', body: JSON })
    |
    v
Flask Route
    |
    |  request.get_json()
    |  validate_*()
    |
    v
Rate Limit Decorator
    |
    |  check_rate_limit(ip) -> bool
    |  (prunes expired timestamps, checks count)
    |
    v
StudyAssistant.method()
    |
    |  Constructs prompt string
    |  call_puter_ai(prompt, max_tokens)
    |
    v
Puter.com AI API
    |
    |  POST https://api.puter.com/v2/ai/chat/completions
    |  or /v2/ai/images/generations
    |
    v
Puter.com Response
    |
    |  Parse JSON
    |  _format_response() (sanitize + HTML markup)
    |
    v
JSON Response -> Browser
    |
    |  result.formatted -> innerHTML (first choice)
    |  or result.quiz -> displayQuiz()
    |  or result.image_url -> <img> tag
```

### 4.4 State Management Strategy

```
+-----------------------------+     +------------------------------+
|   Server-Side (Ephemeral)   |     |   Client-Side (Persistent)   |
|                             |     |                              |
|   Rate Limit Buckets        |     |   Theme (light/dark)         |
|   Chat Conversation History |     |   Chat Message History       |
|   (per user_id, 10 msgs)    |     |   (last 50 messages)        |
|                             |     |                              |
|   Lost on server restart    |     |   Survives page reload       |
+-----------------------------+     +------------------------------+

    Rationale:
    - Server-side state is intentionally ephemeral (no database dependency)
    - Client-side state via localStorage enables persistence without backend
    - Chat history is dual-stored: server holds current session context,
      browser holds permanent log for UI restoration
```

---

## 5. Frontend Architecture

### 5.1 UI Architecture

**Pattern:** Single-page application (SPA-lite) with anchor-based navigation

The page is a single `index.html` with named `<section>` elements. Navigation works via `href="#section-id"` with smooth scrolling. No client-side router — the URL hash drives scroll position only.

```
Page Layout (vertical flow)
=============================

+------------------------------------------+
| NAVBAR (sticky)                          |
|  Logo | Nav Links | Theme Toggle | Menu  |
+------------------------------------------+
| HERO SECTION                             |
|  Headline | CTA | Stats | AI Orb anim   |
+------------------------------------------+
| EXPLAIN SECTION                          |
|  Input: Topic + Level | Output: Result   |
+------------------------------------------+
| QUIZ SECTION                             |
|  Input: Topic + Count + Diff | Quiz UI   |
+------------------------------------------+
| SUMMARIZE SECTION                        |
|  Input: Textarea + File Upload | Summary |
+------------------------------------------+
| CHAT SECTION                             |
|  Messages | Input | Suggestion Buttons   |
+------------------------------------------+
| IMAGE GENERATOR SECTION                  |
|  Input: Prompt | Image Output + Actions  |
+------------------------------------------+
| FOOTER                                   |
|  Links | Social | Powered By             |
+------------------------------------------+
```

### 5.2 Component Tree

```
index.html
├── <nav class="navbar">
│   ├── .logo
│   ├── .nav-links
│   │   ├── a[href="#home"]
│   │   ├── a[href="#explain"]
│   │   ├── a[href="#quiz"]
│   │   ├── a[href="#summarize"]
│   │   ├── a[href="#chat"]
│   │   └── a[href="#image-generator"]
│   └── .nav-actions
│       ├── #theme-toggle (button)
│       └── .menu-toggle (button)
│
├── <section#home>.hero
│   ├── .hero-content (headline, stats, CTA)
│   └── .hero-image (AI orb animation)
│
├── <main>.container
│   ├── <section#explain>
│   │   ├── .input-card (topic input, level select, button)
│   │   └── .output-card (loading spinner, explanation output)
│   │
│   ├── <section#quiz>
│   │   ├── .input-card (topic, count, difficulty, button)
│   │   └── .output-card (quiz questions, options, actions)
│   │
│   ├── <section#summarize>
│   │   ├── .input-card (textarea, file upload, button)
│   │   └── .output-card (summary output)
│   │
│   ├── <section#chat>
│   │   ├── .chat-header (avatar, status)
│   │   ├── .chat-messages (.message.user / .message.ai)
│   │   ├── .chat-input (text input, send button)
│   │   └── .chat-suggestions (.suggestion-btn × 4)
│   │
│   └── <section#image-generator>
│       ├── .input-card (prompt input, button)
│       └── .output-card (image result, download, regenerate)
│
└── <footer>.footer
    ├── .footer-content (4 columns)
    └── .footer-bottom
```

### 5.3 Frontend State Management

**Architecture:** Decentralized state (no reactive framework)

| State | Storage | Scope | Managed By |
|-------|---------|-------|------------|
| Theme | `localStorage('theme')` + `data-theme` attr on `<html>` | Global | `initTheme()` / `toggleTheme()` |
| Chat History | `localStorage('chatHistory')` | Chat section | `loadChatHistory()` / `saveChatMessage()` |
| Quiz State | DOM (class toggles on `.quiz-question`) | Quiz section | `selectAnswer()` / `checkAllAnswers()` / `resetQuiz()` |
| Loading States | DOM (`.hidden` class toggles) | Per-section | `makeApiCall()` shows/hides |
| Error/Toast | DOM (dynamically created/removed elements) | Global | `showError()` / `showRateLimitToast()` |
| File Upload | `FileReader` result → textarea value | Summarize section | `handleFileUpload()` |

**Why no centralized state:**
- Application has only 5 independent features (no cross-feature state dependencies)
- Each feature section is self-contained
- localStorage provides sufficient persistence for the two cross-session states (theme + chat)

### 5.4 Performance Optimizations

| Technique | Where | Impact |
|-----------|-------|--------|
| `defer` script loading | `index.html:345` | Non-blocking parse |
| `loading="lazy"` on images | `script.js:446` | Defers off-screen image load |
| CSS animations via `transform/opacity` | `style.css:291, 470` | GPU-composited (no layout thrash) |
| Minimal reflows | `script.js:518` | Single `appendChild` per message |
| ScrollIntoView with `behavior: smooth` | `script.js:103` | Native smooth scroll (no JS lib) |
| CSS variable theming | `style.css:7-49` | No repaint for full theme swap |

### 5.5 Accessibility Plan

#### 5.5.1 Current State

| WCAG Criterion | Status | Implementation |
|----------------|--------|----------------|
| 1.1.1 Non-text Content | 🟡 Partial | Icons have no `aria-label`; images rely on `alt` from JS |
| 1.4.3 Contrast (Minimum) | 🟢 Pass | Light/dark themes meet ~7:1 ratio on text |
| 1.4.12 Text Spacing | 🟢 Pass | No fixed line-heights; uses `1.6` relative |
| 2.1.1 Keyboard | 🟡 Partial | Form inputs are keyboard-accessible; quiz options are click-only |
| 2.4.6 Headings and Labels | 🟢 Pass | All form elements have `<label>` elements |
| 2.5.3 Label in Name | 🟡 Partial | Icons used as controls lack accessible names |
| 3.3.2 Labels or Instructions | 🟢 Pass | Clear labels above all inputs |
| 4.1.2 Name, Role, Value | 🟡 Partial | Dynamic content (quiz, chat) lacks `aria-live` regions |

#### 5.5.2 Recommended Improvements

```
Priority 1 (High):
  - Add aria-live="polite" to #chat-messages and output containers
  - Add aria-label to icon-only buttons (theme-toggle, send-btn, menu-toggle)

Priority 2 (Medium):
  - Add role="alert" to error toasts
  - Make quiz options focusable with tabindex and Enter/Space handlers
  - Add skip-to-content link

Priority 3 (Low):
  - Add focus-visible outlines for keyboard navigation
  - Ensure all color isn't the only differentiator (add icons to status indicators)
```

---

## 6. Data Flow

### 6.1 Explain Concept Flow

```
User Input: "Quantum Physics" + Level: "Beginner"
    |
    v
script.js: handleExplain()
    |  validate non-empty
    |  makeApiCall('/explain', {topic, level}, 'explain-loading')
    |
    v
app.py: explain_endpoint()
    |  request.get_json()
    |  validate_topic(topic)        -- min 2 chars, max 200
    |  check_rate_limit(user_ip)    -- max 30/min
    |
    v
assistant.explain_concept("Quantum Physics", "beginner")
    |  sanitize level to ALLOWED_LEVELS
    |  build prompt string (with instruction template)
    |
    v
call_puter_ai(prompt, max_tokens=500)
    |  POST to api.puter.com/v2/ai/chat/completions
    |  payload: model=gpt-3.5-turbo, messages=[{role:user, content:prompt}]
    |  timeout=30s
    |
    v
Response: {choices: [{message: {content: "Quantum physics is..."}}]}
    |
    v
_format_response("Quantum physics is...")
    |  sanitize_html() -- bleach (strip tags except p,strong,em,br,ul,ol,li)
    |  markdown-like conversion: **bold**, *italic*, \n\n -> <p>
    |
    v
Return: {success: true, explanation: "...", formatted: "<p>..."}
    |
    v
script.js: outputElement.innerHTML = result.formatted
    |  addCopyButton() -- clipboard API
    |  scrollIntoView()
```

### 6.2 Quiz Generation Flow

```
Same initial path as Explain, but with additional complexity:

assistant.generate_quiz(topic, 5, "medium")
    |  prompt instructs AI to return JSON
    |  call_puter_ai(prompt, max_tokens=800)
    |
    v
AI returns raw text (may contain ```json fences or raw JSON)
    |
    v
JSON Extraction Logic:
    1. Try ```json ... ``` fence
    2. Try ``` ... ``` fence
    3. Fallback: first { to last }
    |
    v
json.loads() -- if fail, return fallback quiz (1 question)
    |
    v
script.js: displayQuiz(result.quiz)
    |  Renders HTML with:
    |    - .quiz-question containers
    |    - .quiz-option clickable divs (inline onclick=selectAnswer())
    |    - .quiz-explanation (hidden by default)
    |    - "Check All Answers" + "Reset Quiz" buttons
    |
    v
User Interaction:
    selectAnswer(index, optionIndex, correctAnswer)
        |  toggles .selected, .correct-answer, .correct/.incorrect classes
        |
    checkAllAnswers()
        |  counts .correct classes, shows alert with score
```

### 6.3 Chat Flow (Stateful)

```
User Message: "What is a black hole?"
    |
    v
script.js: addChatMessage(text, 'user') -- immediate DOM insert
    |  saveChatMessage(text, 'user')    -- persist to localStorage
    |  addTypingIndicator()             -- animated dots
    |
    v
makeApiCall('/chat', {message, user_id})
    |
    v
app.py: chat_endpoint()
    |  validate message (1-1000 chars, non-empty)
    |
    v
assistant.chat_assist(user_id, message)
    |  user_id not in history -> create []
    |  append user message to history list
    |  trim history to last MAX_CHAT_HISTORY (10) entries
    |  build messages array:
    |    [system prompt] + last 4 history entries + current message
    |
    v
call_puter_ai() -- uses full messages array (not single prompt)
    |
    v
Response appended to history
    |  return {success, response, formatted}
    |
    v
script.js: typingIndicator.remove()
    |  addChatMessage(result.response, 'ai')
    |  saveChatMessage(result.response, 'ai')
```

---

## 7. Security Architecture

### 7.1 Threat Model

| Threat | Likelihood | Impact | Mitigation |
|--------|-----------|--------|------------|
| XSS via AI response | Medium | High | `bleach.clean()` on all AI output; `escapeHtml()` on all user content in JS |
| Rate limit abuse | Medium | Medium | IP-based rate limiting (30 req/min); 429 response with retry-after |
| Prompt injection | Medium | Medium | Input length limits (200-1500 chars); no system prompt exposure |
| CSRF | Low | Low | No authentication; no state-changing operations beyond chat |
| Information disclosure | Low | Low | No database; no PII collected; conversation is per-session |

### 7.2 Security Controls

```
Input       →    [Validate]    →    [Sanitize]    →    [Process]
Layer            app.py:77-94        app.py:29-31        app.py:97-311

User Topic  →   2-200 chars     →   —               →   AI prompt
User Notes  →   10-1500 chars   →   —               →   AI prompt
AI Output   →   —               →   bleach.clean()  →   Browser innerHTML
Chat Msg    →   1-1000 chars    →   escapeHtml()    →   DOM (textContent)
Filename    →   —               →   escapeHtml()    →   DOM (textContent)
```

**Key rules:**
- All AI-generated content passes through `bleach.clean()` before `innerHTML` assignment
- All user-generated content in JS uses `escapeHtml()` (DOM `textContent` based)
- No user input is ever evaluated as code (`eval` is absent)
- Flask secret key is generated via `os.urandom(24)` if not provided in environment
- CORS is wide open (`origins: "*"`) — acceptable for public tool with no auth

### 7.3 Rate Limiting

```
Algorithm: Sliding Window (per minute, per IP)

check_rate_limit(user_id):
    now = datetime.now()
    one_minute_ago = now - timedelta(minutes=1)
    // Prune expired timestamps
    timestamps[user_id] = [ts for ts if ts > one_minute_ago]
    // Check count
    if len(timestamps[user_id]) >= 30:
        return False // Rate limited
    // Record new request
    timestamps[user_id].append(now)
    return True

Memory Complexity: O(n) where n = active users × 30 max entries
Cleanup: Automatic on each request (self-pruning)
```

---

## 8. Quality Attributes

### 8.1 Scalability

| Dimension | Current | Limit | Recommendation |
|-----------|---------|-------|----------------|
| Concurrent users | Single process | ~50 simultaneous (Flask dev server) | Add gunicorn/uvicorn with workers |
| Rate limit memory | ~30 timestamps/user | RAM-bound (~1M users ≈ 120MB) | Switch to Redis for multi-process |
| AI provider throughput | Depends on Puter.com | Unknown free-tier cap | Implement exponential backoff |
| Static file serving | Flask built-in | ~100 req/s | Offload to nginx/CDN |

### 8.2 Reliability

**Current MTBF:** Dependent on Puter.com API uptime.

| Failure Mode | Detection | Recovery |
|-------------|-----------|----------|
| AI API timeout (30s) | `requests.exceptions.Timeout` | Returns user-friendly error message |
| AI API 429 | `response.status_code == 429` | Returns "Rate limit reached. Please wait." |
| AI API 5xx | Generic exception handler | Returns "AI service error: {code}" |
| Network down | `requests.exceptions.ConnectionError` | Returns connection error message |
| Malformed AI response | `json.JSONDecodeError` | Returns fallback quiz data |

**Graceful degradation chain:**
```
Puter.com Offline
    → /api/health returns "healthy" (server is up)
    → All /api/* POST endpoints return {success: false, error: "..."}
    → Frontend shows error toast
    → User can still navigate, change theme, read past chat (from localStorage)
```

### 8.3 Maintainability

| Aspect | Score | Reasoning |
|--------|-------|-----------|
| Cohesion | High | All AI logic in `StudyAssistant` class |
| Coupling | Low | Routes only depend on `assistant` singleton |
| Testability | Medium | `StudyAssistant` is testable in isolation; routes need Flask test client |
| Documentation | Medium | Code-level docstrings on complex methods |
| Configuration | High | Environment variables with safe defaults |

### 8.4 Observability

| Concern | Current State | Improvement |
|---------|--------------|-------------|
| Request logging | Flask default (stdout) | Add structured logging (JSON lines) |
| Error tracking | `console.error()` on frontend | Add server-side error aggregation |
| AI provider latency | Not tracked | Wrap `call_puter_ai` with timing |
| Rate limit hits | Implicit (429 returned) | Add metric counter |
| Health endpoint | Returns static status | Add dependency check (Pinger.com reachable?) |

---

## 9. Architecture Decision Records

### ADR-001: Flask (Modular Monolith) vs FastAPI

**Status:** Accepted  

**Context:** The project needs a Python web server to serve static files and proxy AI API requests. The developer is the sole maintainer.

**Options:**
1. **Flask** — Simple, well-known, WSGI-based
2. **FastAPI** — Async-native, OpenAPI generation, auto-validation

**Decision:** Flask

**Rationale:**
- The app has 6 synchronous endpoints — no benefit from async I/O
- The bottleneck is the AI API call (30s timeout), which blocks equally in both frameworks without async DB
- Flask has zero dependency overhead beyond `flask`, `flask-cors`, `requests`, `bleach`
- No OpenAPI docs are needed for a 6-endpoint public API
- Faster to iterate for a solo developer

**Trade-off:**
- FastAPI would provide request validation via Pydantic models — currently done manually
- Flask's dev server is single-threaded; will need gunicorn for production
- No automatic API documentation generation

**Consequences:**
- Production deployment must use WSGI server (gunicorn)
- Input validation is manual and must be kept in sync

---

### ADR-002: Free AI Provider (Puter.com) with Fallback

**Status:** Accepted  

**Context:** The app must work without requiring users to bring their own API key or pay for service.

**Options:**
1. **Puter.com Free API** — No API key, rate-limited, no SLA
2. **OpenAI API** — Requires API key, paid per-token
3. **Ollama (local)** — Free but requires user to run local model
4. **Multiple providers with fallback**

**Decision:** Puter.com as primary, with graceful degradation rather than automated fallback

**Rationale:**
- Zero cost = zero friction for users
- No API key management or `.env` configuration needed
- Graceful degradation (returning error messages) is sufficient for a free tool
- Automated fallback adds complexity (provider health checks, request retry logic) without clear ROI

**Trade-off:**
- No SLA — Puter.com may throttle or shut down free tier
- OpenAI compatibility assumed (uses `gpt-3.5-turbo` model identifier)
- Response quality is opaque and uncontrollable

**Consequences:**
- If Puter.com becomes unreliable, switch requires changing `PUTER_AI_API` and `PUTER_IMAGE_API` constants + potential response format adjustments
- Error messages in UI must remain user-friendly even when AI is down

---

### ADR-003: SQLite for Persistence (When Added)

**Status:** Deferred (not implemented)  

**Context:** Future need to persist user data (favorite topics, quiz history, study sessions) beyond in-memory.

**Options:**
1. **SQLite** — File-based, zero-config, ships with Python
2. **PostgreSQL** — Full-featured, needs server
3. **No database** — Current approach

**Decision:** SQLite, when persistence is needed

**Rationale:**
- Zero infrastructure — the database is a file
- Python's `sqlite3` is in stdlib — zero dependencies
- Application has single-user or low-concurrency read/write patterns
- No need for concurrent write scalability

**Trade-off:**
- SQLite is not suitable for high-write-volume or multi-writer scenarios
- No network access — must run on same machine as Flask
- No role-based access control or advanced query features

**Consequences:**
- When adding persistence, create a `db.py` module with connection pooling
- Use Write-Ahead Logging (WAL) mode for better concurrency
- Migrations via raw SQL files with version table (no Alembic for this scale)

---

### ADR-004: Vanilla JS vs React

**Status:** Accepted  

**Context:** The frontend needs to handle 5 independent feature sections with moderate interactivity.

**Options:**
1. **Vanilla JS** — No framework, plain `script.js`
2. **React** — Component framework with virtual DOM
3. **Alpine.js / htmx** — Lightweight reactive alternatives

**Decision:** Vanilla JS

**Rationale:**
- The entire UI has ~20 interactive elements and 5 API call triggers
- No component reuse between sections (each section is unique)
- No state shared across sections (theme is the only cross-cutting concern — 1 line of JS)
- Zero build tooling = zero config, zero dependencies, instant page load
- A React app would add ~40KB of JS + build pipeline for no structural benefit

**Trade-off:**
- DOM manipulation is imperative and manual (no reconciliation)
- Quiz and chat state is managed via DOM classes rather than data structures
- Adding complex features (real-time collaboration, drag-and-drop) would be harder

**Consequences:**
- All DOM state is inferred from CSS classes (quiz `.correct`, `.incorrect`)
- HTML templates are string concatenation (not JSX)
- If the app grows beyond ~1500 lines of JS, consider migrating to React or Svelte

---

### ADR-005: Rate Limiting — In-Memory vs Redis

**Status:** Accepted  

**Context:** The app needs to prevent abuse of the free AI API. The current deployment is single-process.

**Options:**
1. **In-Memory (defaultdict)** — Simple, process-scoped
2. **Redis** — External cache, shared across processes
3. **Flask-Limiter** — Library with extensible backends

**Decision:** In-memory via `defaultdict(list[datetime])` + custom decorator

**Rationale:**
- Single-process deployment — no need for shared state
- Zero external dependencies (no Redis server to manage)
- The implementation is 15 lines of Python with automatic cleanup
- 30 entries per IP × moderate users fits in memory trivially
- Rate limit state is ephemeral — no persistence needed

**Trade-off:**
- Rate limit resets on server restart (acceptable for a free tool)
- Not compatible with multi-worker gunicorn (each worker has its own counter)
- IP-based rate limiting can be circumvented (VPN, proxies)

**Consequences:**
- If moving to multi-worker deployment, switch to Redis backend:
  - Add `redis-py` dependency
  - Replace `defaultdict` with `redis.Redis` + sorted sets (ZADD/ZREMRANGEBYSCORE)
  - Or use `Flask-Limiter` with `RedisStorage`
- IP detection via `request.remote_addr` may be inaccurate behind proxies (add `X-Forwarded-For` support)

---

## 10. Trade-off Analysis

### 10.1 Critical Trade-offs

| Decision | Benefit | Cost | Verdict |
|----------|---------|------|---------|
| Single Flask file | Fastest possible development | Scales poorly; hard to navigate at >1000 lines | Accept for MVP |
| In-memory state | Zero infrastructure | Lost on restart; not shareable | Accept for MVP |
| No authentication | Zero friction | No personalization; no abuse tracing | Accept — public tool |
| Vanilla JS | Zero build pipeline | Manual DOM management | Accept for current scale |
| bleach sanitization | Prevents XSS | Strips some valid HTML from AI output | Accept — safety first |
| Fixed AI model (gpt-3.5-turbo) | Predictable responses | No model selection | Accept — simplicity |

### 10.2 Quality Attribute Trade-off Matrix

```
               +--------------------------------------------+
               |  Simplicity  |  Scalability  |  Resilience |
+--------------+--------------+---------------+-------------+
| Single File  |     ★★★      |      ★        |     ★★      |
| In-Memory    |     ★★★      |      ★        |     ★       |
| Vanilla JS   |     ★★★      |     ★★★       |     ★★      |
| Puter.com    |     ★★★      |      ★        |     ★       |
| No Database  |     ★★★      |     ★★★       |     ★★      |
+--------------+--------------+---------------+-------------+

    ★★★ = Strong   ★★ = Adequate   ★ = Weak
    Verdict: StudyAI optimizes for Simplicity above all else.
```

---

## 11. Deployment Architecture

### 11.1 Current Deployment

```
                          +-------------------+
                          |   User's Device   |
                          |  (Any browser)    |
                          +--------+----------+
                                   |
                                   | HTTP/HTTPS
                                   |
                          +--------+----------+
                          |   Flask Server    |
                          |  (Python 3.10+)   |
                          |                   |
                          |  app.py (single   |
                          |   process)        |
                          |                   |
                          |  Port 5000        |
                          +--------+----------+
                                   |
                                   | HTTPS
                                   |
                          +--------+----------+
                          |  Puter.com API    |
                          |  (External)       |
                          +-------------------+
```

### 11.2 Production Deployment (Recommended)

```
                          +-------------------+
                          |     CDN / nginx    |
                          |  (Static assets:   |
                          |   .html, .css, .js)|
                          +--------+----------+
                                   |
                          +--------+----------+
                          |    nginx Reverse   |
                          |    Proxy           |
                          |                    |
                          |  TLS termination   |
                          |  Rate limiting     |
                          +--------+----------+
                                   |
                          +--------+----------+
                          |  gunicorn  x4      |
                          |  (prefork workers) |
                          |                    |
                          |  Flask App         |
                          |  StudyAssistant    |
                          +--------+----------+
                                   |
                          +--------+----------+
                          |  Puter.com API     |
                          +-------------------+

    Note: In multi-worker mode, move rate limiting to Redis.
    Static files should be served by nginx, not Flask.
```

### 11.3 Environment Configuration

```bash
# Required
PORT=5000                    # Server port (default: 5000)

# Optional
FLASK_DEBUG=True             # Debug mode (default: False)
FLASK_SECRET_KEY=<random>    # Session key (default: os.urandom(24))

# Future
DATABASE_PATH=/data/study.db # SQLite path (ADR-003)
REDIS_URL=redis://localhost   # Rate limit store (ADR-005)
```

---

## 12. Future Roadmap

### Phase 2 — Persistence (SQLite)

```
ADR-003 implementation:
- Add db.py with SQLite connection (WAL mode)
- Schema: users, sessions, quiz_results, chat_logs
- Optional: PostgreSQL via DATABASE_URL env var
- Simple migrations: raw SQL + version table
```

### Phase 3 — Multi-Provider AI

```
- Provider abstraction layer (AIService interface)
- OpenRouter, Groq, or Ollama as fallback providers
- Provider health check + automatic failover
- User-selectable model in UI
```

### Phase 4 — Production Hardening

```
- Multi-worker gunicorn deployment
- Redis-based rate limiting (ADR-005)
- Structured JSON logging
- Prometheus metrics endpoint
- Dockerfile + docker-compose.yml
```

---

## Appendix A: File Sizes & Complexity

| File | Lines | Role | Complexity Score |
|------|-------|------|-----------------|
| `app.py` | 431 | Backend server | Medium — single class + routes |
| `script.js` | 717 | Frontend logic | Medium — 15 functions, DOM-heavy |
| `index.html` | 347 | UI structure | Low — semantic HTML |
| `style.css` | 886 | Visual design | Medium — variables, responsive, dark mode |
| `requirements.txt` | 4 | Dependencies | Trivial — Flask, Flask-CORS, requests, bleach |

## Appendix B: Dependency Graph

```
requirements.txt
├── Flask           (web framework)
├── Flask-CORS      (cross-origin support)
├── requests        (HTTP client for AI API)
└── bleach          (HTML sanitization)

Browser (no build step):
├── Font Awesome 6.4.0  (CDN)
└── Google Fonts Poppins + Roboto Mono (CDN)
```

## Appendix C: Glossary

| Term | Definition |
|------|------------|
| BLL | Business Logic Layer |
| C4 | Context-Container-Component-Code (architecture model) |
| CORS | Cross-Origin Resource Sharing |
| CSRF | Cross-Site Request Forgery |
| MTBF | Mean Time Between Failures |
| RPC | Remote Procedure Call |
| SPA | Single Page Application |
| WAL | Write-Ahead Logging (SQLite mode) |
| WCAG | Web Content Accessibility Guidelines |
| XSS | Cross-Site Scripting |
