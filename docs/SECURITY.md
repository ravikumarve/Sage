# Security Architecture — StudyAI

> **StudyAI** is an AI-powered study assistant: Flask backend, vanilla JS frontend, Puter.com free AI API.
> This document covers threat model, current posture, hardening plan, and remediation timeline.

---

## 1. Threat Model (STRIDE Analysis)

### Spoofing — No authentication currently

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| Unauthenticated API access | High | Medium | **HIGH** |
| Client IP spoofing (rate limit bypass) | Low | Low | LOW |
| API abuse by malicious actors | Medium | Medium | **HIGH** |

**Current state:** No auth at all. Rate limiting is IP-based (easily spoofed via VPN/proxy).

**Plan:**
- Phase 1: API key authentication for programmatic access
- Phase 2: OAuth 2.0 (Google/GitHub) for user accounts
- Phase 3: JWT session tokens with refresh rotation

### Tampering — Input validation in place

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| XSS through topic/question input | Low | High | **HIGH** |
| HTML injection in notes | Low | High | **HIGH** |
| JSON payload manipulation | Medium | Low | MEDIUM |
| Request parameter poisoning | Low | Medium | MEDIUM |

**Current state:** `bleach.clean()` on backend with whitelist tags. `escapeHtml()` on frontend for user-generated content display. Input length validation (topic ≤ 200 chars, notes ≤ 1500 chars).

**Gaps:**
- Frontend `formatChatResponse` uses `escapeHtml` before regex replacements — correct order ✓
- But `selectAnswer`, `displayQuiz`, `checkAllAnswers` render user-facing quiz content from AI without `escapeHtml` (AI-generated, but still a risk surface)
- Backend `_format_response` calls `sanitize_html` then replaces `**`/`*` — correct order ✓

### Repudiation — No audit trail

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| No request logging | High | Medium | **MEDIUM** |
| No user action history | High | Medium | **MEDIUM** |
| Cannot trace abuse source | Medium | High | **HIGH** |

**Current state:** No logging beyond Python exceptions. No audit trail for API requests.

**Plan:**
- Add structlog for structured logging of every API request (IP, endpoint, timestamp)
- Keep logs for 90 days
- Regular log rotation (logrotate)

### Information Disclosure — Partially handled

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| Stack trace leakage in error responses | Low | High | **HIGH** |
| AI API responses containing sensitive data | Medium | Medium | MEDIUM |
| Debug mode enabled in production | Low | Critical | **CRITICAL** |
| Verbose error messages | Low | Medium | MEDIUM |

**Current state:**
- All exceptions return `{"success": False, "error": "User-friendly message"}` — no stack trace leakage ✓
- AI errors: `"AI service error: {status_code}"` — doesn't leak internals ✓
- Connection errors: generic messages ✓
- `app.secret_key` falls back to `os.urandom(24)` if not in env — correct ✓

**Gap:** `FLASK_DEBUG` defaults to `False` but if set to `True` in production, Werkzeug debugger exposes code execution via browser.

### Denial of Service — Rate limiting active

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| Brute-force API calls | Medium | Medium | **HIGH** |
| Memory exhaustion (chat history) | Medium | Low | MEDIUM |
| AI API cost exhaustion (future paid tier) | Medium | High | **HIGH** |
| Slow loris / connection exhaustion | Low | Medium | LOW |

**Current state:** In-memory sliding window rate limiter — 30 req/min/IP. Returns `429` with `retry_after`. Resets on server restart.

**Gaps:**
- In-memory: doesn't survive restart or scale across multiple gunicorn workers
- No Redis-based shared rate limiting
- Chat history stored in per-user dict with 10 message cap — prevents memory DoS ✓
- No concurrency limiting (e.g., max 3 simultaneous requests per IP)

### Elevation of Privilege — Not applicable yet

| Risk | Likelihood | Impact | Priority |
|------|-----------|--------|----------|
| No admin roles or user accounts | N/A | N/A | LOW |

**Current state:** Single-tier application with no user roles. All users are anonymous.

**Plan:** When auth is added, implement RBAC with least privilege principle.

---

## 2. Current Security Posture Assessment

### What's Done Right ✅

| Area | Details |
|------|---------|
| **Input validation** | `validate_topic()`, `validate_notes()` — type checks, length bounds |
| **HTML sanitization** | `bleach.clean()` on backend with whitelist tags only (`p`, `strong`, `em`, `br`, `ul`, `ol`, `li`) |
| **Frontend output encoding** | `escapeHtml()` for all user-content display |
| **No hardcoded secrets** | `FLASK_SECRET_KEY` from env; falls back to `os.urandom(24)` |
| **Rate limiting** | 30 req/min per IP; `429` response with `retry_after` header |
| **CORS** | Configured via `flask-cors` (currently permissive for dev) |
| **No database** | No SQL injection risk; no credentials to leak |
| **Safe error handling** | All exceptions caught; user-friendly messages; no stack traces |
| **AI API timeout** | 30s timeout on all outbound requests |
| **Chat history cap** | 10 messages per user; prevents unbounded memory growth |

### What's Missing ❌

| Area | Severity | Details |
|------|----------|---------|
| **No HTTPS** | CRITICAL | Dev only; must be enforced in production via nginx/Certbot |
| **No auth** | HIGH | Anyone can call APIs; no user accounts; no access control |
| **CORS too permissive** | HIGH | `origins: "*"` allows any site to call the API |
| **No security headers** | HIGH | No CSP, HSTS, X-Frame-Options, X-Content-Type-Options |
| **No CSRF protection** | HIGH | API is POST-only with JSON — no CSRF token validation |
| **In-memory rate limit** | MEDIUM | Doesn't persist; not shared across workers |
| **No audit logging** | MEDIUM | No request logging; can't trace abuse |
| **No session management** | MEDIUM | No cookies; no session security attributes |
| **No dependency scanning** | MEDIUM | No automated CVE checks |
| **Dev secret in .env** | LOW | `.env` has `GEMINI_API_KEY` (unused) and placeholder `SECRET_KEY` |
| **No concurrency limit** | LOW | No cap on concurrent requests per IP |

---

## 3. Security Hardening Plan

### 3.1 Security Headers (via Nginx)

Configured in the Nginx `deploy/studyai.nginx`:

```nginx
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Content-Security-Policy "
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com;
    style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com;
    font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com;
    img-src 'self' https: data:;
    connect-src 'self' https://api.puter.com;
    frame-ancestors 'none';
" always;
```

**CSP Breakdown:**
| Directive | Allowlist | Reason |
|-----------|-----------|--------|
| `default-src` | `'self'` | Block everything by default |
| `script-src` | `'self'` + `'unsafe-inline'` + cdnjs | Font Awesome icons via JS |
| `style-src` | `'self'` + cdnjs + fonts.gstatic.com | Font Awesome + Google Fonts |
| `font-src` | cdnjs + fonts.gstatic.com | Font files |
| `img-src` | `'self'` + `https:` + `data:` | AI-generated images (external URLs) |
| `connect-src` | `'self'` + `api.puter.com` | API calls to Puter.com |
| `frame-ancestors` | `'none'` | Anti-clickjacking |

### 3.2 Flask-Talisman (Alternative to Nginx headers)

Install: `pip install flask-talisman`

```python
from flask_talisman import Talisman

talisman = Talisman(
    app,
    content_security_policy={
        'default-src': "'self'",
        'script-src': ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
        'style-src': ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
        'font-src': ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
        'img-src': ["'self'", "https:", "data:"],
        'connect-src': ["'self'", "https://api.puter.com"],
        'frame-ancestors': "'none'",
    },
    force_https=True,
    strict_transport_security=True,
    session_cookie_secure=True,
    session_cookie_http_only=True,
    session_cookie_samesite='Lax',
)
```

### 3.3 CSRF Protection

Install: `pip install flask-wtf`

```python
from flask_wtf.csrf import CSRFProtect

csrf = CSRFProtect(app)

# For POST endpoints, require CSRF token:
# Frontend sends: 'X-CSRFToken': csrf_token
# Backend validates automatically
```

**Since the API is JSON-only and consumed by a JS frontend, a simpler approach:**

```python
# Custom CSRF token (stateless, HMAC-based)
import hmac
import hashlib

def generate_csrf_token():
    return hmac.new(
        app.secret_key.encode(),
        request.remote_addr.encode(),
        hashlib.sha256
    ).hexdigest()

# Validate on every POST
def validate_csrf():
    token = request.headers.get('X-CSRF-Token')
    if not token or not hmac.compare_digest(token, generate_csrf_token()):
        return False
    return True
```

### 3.4 Rate Limit Tiers

Replace single rate limit with tiered system:

```python
RATE_LIMITS = {
    'anonymous': 20,   # 20 req/min
    'authenticated': 60,  # 60 req/min
    'premium': 120,    # future
}

def check_rate_limit(user_id: str) -> bool:
    key = f"ratelimit:{user_id}"
    window = 60
    now = int(time.time())
    limit = RATE_LIMITS.get(get_user_tier(user_id), 20)

    pipe = redis_client.pipeline()
    pipe.zadd(key, {now: now})
    pipe.zremrangebyscore(key, 0, now - window)
    pipe.zcard(key)
    pipe.expire(key, window)
    pipe.execute()

    count = pipe.execute()[2]
    return count <= limit
```

### 3.5 API Key Authentication

```python
import secrets

API_KEYS = {}  # In production: Redis hash or database

def generate_api_key() -> str:
    return f"sk-{secrets.token_urlsafe(32)}"

def require_api_key(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        if not api_key or api_key not in API_KEYS:
            return jsonify({"success": False, "error": "Invalid API key"}), 401
        return f(*args, **kwargs)
    return decorated
```

### 3.6 Secrets Management

- All secrets in `.env` — never committed to git
- `.env` must be in `.gitignore` ✓
- Use `python-dotenv` to load at startup ✓
- Rotate secrets quarterly
- For production: use a secret manager (e.g., HashiCorp Vault, AWS Secrets Manager)

**Current `.env` file check:**
```bash
# Security: .env exists and has content
$ cat .env
GEMINI_API_KEY=REDACTED_UNUSED_KEY  # ⚠️ UNUSED key present — remove
FLASK_ENV=development        # ⚠️ 'development' leaks debug info
SECRET_KEY=your-secret...   # ⚠️ Placeholder — not a real secret
```

**Immediate action required:**
1. Remove unused `GEMINI_API_KEY`
2. Generate real `FLASK_SECRET_KEY` with `secrets.token_hex(32)`
3. Set `FLASK_ENV=production` or remove the env var

---

## 4. Input/Output Security

### Backend Input Validation

| Field | Validation | Location |
|-------|-----------|----------|
| `topic` | String, 2-200 chars, strip | `validate_topic()` at `app.py:77` |
| `notes` | String, 10-1500 chars, strip | `validate_notes()` at `app.py:88` |
| `level` | Must be in `ALLOWED_LEVELS` | `app.py:334` |
| `difficulty` | Must be in `ALLOWED_DIFFICULTIES` | `app.py:360` |
| `num_questions` | Integer, clamped to 1-10 | `app.py:355` |
| `message` | String, 1-1000 chars | `app.py:392-399` |
| `prompt` | Same as topic validation | `app.py:413` |

### Backend Output Sanitization

```python
# app.py:29-31
def sanitize_html(text: str) -> str:
    allowed_tags = ['p', 'strong', 'em', 'br', 'ul', 'ol', 'li']
    return bleach.clean(text, tags=allowed_tags, strip=True)

# Called in _format_response (app.py:305-311)
# Order: sanitize first, then apply formatting markup
```

### Frontend Output Encoding

```javascript
// script.js:638-641
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
```

**Usage audit:**

| Location | Uses escapeHtml? | Safe? |
|----------|-----------------|-------|
| `addChatMessage` (user message) | ✅ Yes (`message`) | ✅ |
| `addChatMessage` (AI response) | ✅ Yes via `formatChatResponse` → `escapeHtml` | ✅ |
| `formatChatResponse` | ✅ `escapeHtml` first, then regex formatting | ✅ |
| `displayQuiz` (quiz question text) | ❌ Direct innerHTML from AI | ⚠️ AI-generated, but low risk |
| `displayQuiz` (quiz options) | ❌ Direct innerHTML | ⚠️ Same as above |
| `handleImageGeneration` (image URL) | ✅ Yes (`escapeHtml(prompt)`) | ✅ |
| `showError` | ✅ Yes | ✅ |
| `regenerateImage` | ✅ Yes | ✅ |
| `addCopyButton` | ✅ Yes | ✅ |

**Fix for quiz display:** Add `escapeHtml` call before rendering AI-generated quiz content:

```javascript
// Mitigation: wrap in escapeHtml, then allow safe formatting
function displayQuiz(quizData) {
    // ... template literals should use escapeHtml for question/option text
    q.options.map(opt => `${escapeHtml(opt)}`)
}
```

### Parameterized Queries (Future Database)

When SQLite or PostgreSQL is added, always use parameterized queries:

```python
# ✅ Safe
cursor.execute("SELECT * FROM users WHERE email = ?", (email,))

# ❌ Dangerous
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")
```

---

## 5. Dependency Security

### Current Dependencies

| Package | Version | Purpose | Known Vulns (June 2026) |
|---------|---------|---------|------------------------|
| `Flask` | 3.0.0 | Web framework | None critical |
| `flask-cors` | 4.0.1 | CORS headers | None |
| `requests` | 2.32.0 | HTTP client (AI API) | None |
| `bleach` | 6.1.0 | HTML sanitization | None |
| `python-dotenv` | 1.0.1 | Environment loading | None |

### Automated Scanning

**Safety CLI:**
```bash
pip install safety
safety check -r requirements.txt --full-report
```

**pip-audit:**
```bash
pip install pip-audit
pip-audit -r requirements.txt
```

**Bandit (static analysis):**
```bash
pip install bandit
bandit -r app.py -f json
```

### Dependabot Configuration

Create `.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
      - "security"
    commit-message:
      prefix: "chore"
      include: "scope"
```

---

## 6. Vulnerability Log (Current State)

| # | Vulnerability | Severity | Location | Impact | Fix Effort |
|---|--------------|----------|----------|--------|------------|
| V-01 | **Debug mode could be enabled in prod** | **CRITICAL** | `app.py:430` — `FLASK_DEBUG` env var | Remote code execution via Werkzeug debugger | 15 min |
| V-02 | **CORS allows any origin (`*`)** | **HIGH** | `app.py:14` — `origins: "*"` for all `/api/*` | Any website can make API calls from user's browser | 15 min |
| V-03 | **No security headers** | **HIGH** | Global — no CSP, HSTS, X-Frame-Options | XSS, clickjacking, MIME sniffing | 1 hr |
| V-04 | **No authentication** | **HIGH** | All endpoints — no API key, no session | Unrestricted API access; no abuse attribution | 4 hrs |
| V-05 | **No CSRF protection** | **HIGH** | All POST endpoints | Cross-site request forgery (token-based) | 2 hrs |
| V-06 | **No HTTPS (dev)** | **MEDIUM** | `app.py:429` — dev server is HTTP | Man-in-the-middle; credential exposure | 15 min (dev) / 1 hr (prod nginx) |
| V-07 | **In-memory rate limiting** | **MEDIUM** | `app.py:21` — `request_timestamps` dict | Rate limit resets on restart; not shared across workers | 2 hrs (Redis) |
| V-08 | **No audit logging** | **MEDIUM** | Global — no request logging | Can't detect or trace abuse | 1 hr (structlog) |
| V-09 | **Quiz output not sanitized** | **LOW** | `script.js:277-320` — AI quiz content rendered directly | AI-generated content could contain malicious HTML | 30 min |
| V-10 | **Unused GEMINI_API_KEY in .env** | **LOW** | `.env` — key for unused provider | Unnecessary secret exposure if .env leaks | 5 min |
| V-11 | **No concurrency limiting** | **LOW** | `app.py` — no cap on simultaneous requests | Resource exhaustion under heavy load | 1 hr |
| V-12 | **Session secret is placeholder** | **LOW** | `.env` — `SECRET_KEY=your-secret-key-here` | Weak session signing if .env not overridden | 5 min |

---

## 7. Security Checklist (Pre-Launch)

### Tier 1: Critical — Must Fix Before Production

- [ ] **V-01** Set `FLASK_DEBUG=False` in production environment
- [ ] **V-02** Restrict CORS origins to your domain: `resources={r"/api/*": {"origins": "https://studyai.example.com"}}`
- [ ] **V-06** Enable HTTPS via nginx + Let's Encrypt Certbot
- [ ] **V-03** Configure security headers (CSP, HSTS, X-Frame-Options) in nginx
- [ ] **V-12** Generate a real `FLASK_SECRET_KEY` and set it in production `.env`
- [ ] **V-10** Remove unused `GEMINI_API_KEY` from `.env`

### Tier 2: High — Fix Within 1 Week

- [ ] **V-04** Implement API key authentication for programmatic access
- [ ] **V-05** Add CSRF token validation for POST requests
- [ ] **V-07** Replace in-memory rate limiting with Redis-based shared rate limiting
- [ ] **V-08** Add structlog for structured API request logging

### Tier 3: Medium — Fix Within 1 Month

- [ ] **V-09** Add `escapeHtml()` to quiz display template
- [ ] **V-11** Add concurrency limiting (max 3 simultaneous requests per IP)
- [ ] Add `.env` to `.gitignore` if not already present
- [ ] Configure log rotation (logrotate)
- [ ] Set up Sentry error tracking
- [ ] Configure Dependabot for automated dependency updates

### Tier 4: Low — Future Enhancements

- [ ] Add OAuth 2.0 authentication (Google/GitHub)
- [ ] Implement RBAC (admin, user, anonymous)
- [ ] Add rate limit tiers (anonymous: 20/min, authenticated: 60/min)
- [ ] Implement session management (JWT with refresh rotation)
- [ ] Add API usage dashboard and monitoring
- [ ] Conduct penetration testing
- [ ] Consider bug bounty program

---

## 8. Remediation Timeline

```
Week 1-2: Pre-Launch Blitz ⚡
  ├─ Day 1:  FLASK_DEBUG=False, restrict CORS, generate secret key, remove unused .env vars
  ├─ Day 2:  nginx + HTTPS + security headers (CSP, HSTS, etc.)
  ├─ Day 3:  Add structlog audit logging
  ├─ Day 4:  Add CSRF token validation
  └─ Day 5:  API key authentication

Week 3-4: Hardening 🛡️
  ├─ Day 1-2:  Redis-based rate limiting
  ├─ Day 3:    Quiz output sanitization fix
  ├─ Day 4:    Concurrency limiting
  └─ Day 5:    Sentry error tracking + Dependabot config

Week 5-8: Post-Launch Polish 🧹
  ├─ Auth:     OAuth 2.0 (Google/GitHub)
  ├─ RBAC:     Rate limit tiers + user roles
  ├─ Session:  JWT with refresh rotation
  └─ Testing:  Security audit + penetration test
```

## Appendix A: Security Commands Quick Reference

```bash
# Generate Flask secret key
python -c "import secrets; print(secrets.token_hex(32))"

# Generate API key
python -c "import secrets; print('sk-' + secrets.token_urlsafe(32))"

# Scan dependencies for CVEs
pip install pip-audit safety bandit
pip-audit -r requirements.txt
safety check -r requirements.txt --full-report
bandit -r app.py

# Test HTTPS
curl -vI https://studyai.example.com
# Check response headers:
#   Strict-Transport-Security ✓
#   X-Frame-Options: DENY ✓
#   Content-Security-Policy ✓

# Test CSP
curl -s -D- https://studyai.example.com | grep -i content-security-policy

# Test rate limiting
for i in {1..35}; do curl -s -o /dev/null -w "%{http_code}\n" \
  -X POST https://studyai.example.com/api/explain \
  -H "Content-Type: application/json" \
  -d '{"topic":"test"}'; done

# Check SSL configuration
curl https://www.ssllabs.com/ssltest/analyze.html?d=studyai.example.com
```

## Appendix B: .gitignore Template

```
# Environment
.env
.env.*

# Python
__pycache__/
*.py[cod]
venv/
.venv/
*.egg-info/
dist/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log

# Backups
backups/

# Security
*.pem
*.key
```
