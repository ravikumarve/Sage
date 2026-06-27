# StudyAI — Development Guidelines

> **Version:** 1.0  
> **Status:** Active  
> **Last Updated:** 2026-06-27  
> **Audience:** All contributors and AI coding agents working on this repository

---

## Table of Contents

1. [Code Style & Conventions](#1-code-style--conventions)
2. [Git Workflow](#2-git-workflow)
3. [Testing Strategy](#3-testing-strategy)
4. [Code Review Checklist](#4-code-review-checklist)
5. [Documentation Standards](#5-documentation-standards)
6. [Environment Setup](#6-environment-setup)
7. [Debugging & Profiling](#7-debugging--profiling)
8. [Contribution Workflow](#8-contribution-workflow)
9. [Security Guidelines](#9-security-guidelines)
10. [AI Agent Instructions](#10-ai-agent-instructions)

---

## 1. Code Style & Conventions

### 1.1 Python (app.py, db.py, providers/)

#### Formatting
- **Indentation:** 4 spaces (no tabs)
- **Line length:** 100 characters maximum
- **Quotes:** Double quotes for strings (`"hello"`) — single quotes only for short identifiers
- **Trailing commas:** Required in multi-line data structures

```python
# Good
ALLOWED_LEVELS = {'beginner', 'intermediate', 'advanced'}
CONFIG_DEFAULTS = {
    "port": 5000,
    "debug": False,
    "theme": "light",
}

# Bad — no trailing comma, inconsistent quotes
CONFIG_DEFAULTS = {
    "port": 5000,
    "debug": False
}
```

#### Imports
Group imports in this order, separated by a blank line:

```python
# 1. Standard library
import os
import json
import time
from datetime import datetime, timedelta
from collections import defaultdict
from functools import wraps
from typing import Optional

# 2. Third-party
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import bleach

# 3. Local application
from db import get_db
from providers import AIProvider
from srs import FSRS
```

#### Naming
| Construct | Convention | Example |
|---|---|---|
| Functions | `snake_case` | `check_rate_limit()`, `validate_topic()` |
| Variables | `snake_case` | `user_id`, `retry_after` |
| Classes | `PascalCase` | `StudyAssistant`, `FSRS` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_CHAT_HISTORY`, `RATE_LIMIT_PER_MINUTE` |
| Private methods | `_leading_underscore` | `_format_response()` |
| Protected attributes | `_leading_underscore` | `self._conversation_history` |

#### Type Hints
Use type hints for all function signatures. Don't use them for local variables.

```python
def validate_topic(topic: Optional[str]) -> tuple[bool, str]:
    """Validate a topic string.
    
    Args:
        topic: The topic to validate (may be None).
        
    Returns:
        Tuple of (is_valid: bool, error_message: str).
    """
    if not topic or not isinstance(topic, str):
        return False, "Topic is required"
    topic = topic.strip()
    if len(topic) < 2:
        return False, "Topic must be at least 2 characters"
    if len(topic) > 200:
        return False, "Topic must be less than 200 characters"
    return True, ""
```

#### Docstrings
- All public functions, classes, and methods require docstrings
- Follow [Google style](https://google.github.io/styleguide/pyguide.html#383-functions-and-methods) docstrings
- One-line docstrings OK for trivial getters/setters
- Document `Args`, `Returns`, `Raises` for complex functions

```python
def call_puter_ai(self, prompt: str, max_tokens: int = 500) -> str:
    """Send a prompt to Puter.com AI API and return the response.
    
    Handles timeout, connection errors, and malformed responses
    by returning user-friendly error strings instead of raising.
    
    Args:
        prompt: The text prompt to send to the AI.
        max_tokens: Maximum tokens in the response (default: 500).
        
    Returns:
        The AI response text, or an error message string.
    """
```

#### Error Handling
- Catch specific exceptions, never bare `except:`
- Return structured error responses from API endpoints
- Let exceptions propagate to Flask error handlers for unexpected errors

```python
# Good
try:
    response = requests.post(url, json=payload, timeout=30)
    response.raise_for_status()
except requests.exceptions.Timeout:
    return {"success": False, "error": "Request timed out"}
except requests.exceptions.HTTPError as e:
    return {"success": False, "error": f"API error: {e.response.status_code}"}

# Bad — catches everything
try:
    response = requests.post(url, json=payload)
except:
    return {"error": "Something went wrong"}
```

### 1.2 JavaScript (script.js)

#### Formatting
- **Indentation:** 4 spaces (no tabs)
- **Quotes:** Single quotes for strings (`'hello'`)
- **Semicolons:** Required at end of statements
- **Spacing:** Space after keywords (`if ()`, `for ()`, `while ()`)

```javascript
// Good
function handleExplain() {
    const topic = document.getElementById('topic').value.trim();
    if (!topic) {
        showError('Please enter a topic');
        return;
    }
}

// Bad
function handleExplain(){
    const topic=document.getElementById('topic').value.trim()
    if(!topic){
        showError('Please enter a topic')
        return
    }
}
```

#### Naming
| Construct | Convention | Example |
|---|---|---|
| Functions | `camelCase` | `handleExplain()`, `makeApiCall()` |
| Variables | `camelCase` | `userID`, `chatMessages` |
| Classes/Constructors | `PascalCase` | (not used currently) |
| Constants | `UPPER_SNAKE_CASE` | `API_BASE_URL`, `USER_ID` |
| DOM element IDs | `kebab-case` | `explain-btn`, `chat-input` |

#### Async/Await
Always prefer `async/await` over `.then()` chains. Handle errors with try/catch.

```javascript
async function handleQuiz() {
    try {
        const result = await makeApiCall('/quiz', { topic, num_questions });
        if (result) {
            displayQuiz(result.quiz);
        }
    } catch (error) {
        showError(error.message);
    }
}
```

#### DOM Manipulation
- Cache DOM queries in variables when reused
- Use `classList.add()` / `classList.remove()` instead of `className =`
- Always sanitize user content with `escapeHtml()` before inserting into DOM

```javascript
// Good
const chatMessages = document.getElementById('chat-messages');
const messageDiv = document.createElement('div');
messageDiv.className = `message ${sender}-message`;
chatMessages.appendChild(messageDiv);

// Bad — inline element creation with innerHTML
document.getElementById('chat-messages').innerHTML +=
    `<div class="message ${sender}-message">...</div>`;
```

#### Event Listeners
- Use `addEventListener()`, never `onclick` HTML attributes
- Prefer named functions over anonymous closures

```javascript
// Good
const button = document.getElementById('explain-btn');
button.addEventListener('click', handleExplain);

// Acceptable for simple cases
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleChat();
});

// Bad
<button onclick="handleExplain()">Explain</button>
```

### 1.3 CSS (style.css)

#### Formatting
- **Indentation:** 4 spaces
- **One property per line**
- **Alphabetize properties** within each rule

```css
.card {
    background: var(--card-bg);
    border-radius: var(--border-radius);
    box-shadow: var(--shadow);
    color: var(--text-primary);
    padding: 2rem;
    transition: var(--transition);
}
```

#### Naming
- **kebab-case** for class names: `.quiz-container`, `.chat-messages`
- Descriptive names based on content, not appearance: `.empty-state` not `.gray-box`
- BEM-like naming for related components: `.quiz-question`, `.quiz-question.correct`

```css
/* Good */
.quiz-question { }
.quiz-question.correct { }
.quiz-option { }
.quiz-option.selected { }
.quiz-explanation { }

/* Bad — appearance-based */
.blue-box { }
.big-text { }
.left-panel { }
```

#### CSS Variables
All design tokens are defined in `:root` at the top of `style.css`. Add new variables here before using them in component styles.

```css
:root {
    --primary: #4361ee;
    --primary-dark: #3a56d4;
    --secondary: #7209b7;
    --success: #4cc9f0;
    --warning: #f8961e;
    --danger: #f94144;
    --border-radius: 12px;
    --shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    --transition: all 0.3s ease;
}

[data-theme="dark"] {
    --primary: #5a75f5;
    --primary-dark: #4a65e5;
    --shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}
```

#### Responsive Design
- Use CSS Grid (`grid-template-columns`) for layout
- Single breakpoint at `768px` for mobile
- Larger breakpoint at `992px` for tablets

```css
.explain-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
}

@media (max-width: 768px) {
    .explain-container {
        grid-template-columns: 1fr;
    }
}
```

### 1.4 HTML (index.html)

#### Structure
- Use semantic HTML5 elements: `<nav>`, `<main>`, `<section>`, `<footer>`
- Each section needs an `id` attribute for anchor navigation
- All form inputs require associated `<label>` elements

```html
<section id="explain" class="section">
    <h2><i class="fas fa-comment-dots"></i> Explain Any Concept</h2>
    <p class="section-subtitle">Get simple explanations for any topic at your level</p>
    
    <div class="input-card">
        <div class="input-group">
            <label for="topic"><i class="fas fa-book"></i> What do you want to learn?</label>
            <input type="text" id="topic" placeholder="e.g., Quantum Physics...">
        </div>
    </div>
</section>
```

#### Accessibility
- All icon-only buttons need `aria-label`
- Use `aria-live="polite"` on dynamic content areas
- Images require `alt` attributes

```html
<button class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode">
    <i class="fas fa-moon"></i>
</button>

<div id="chat-messages" aria-live="polite">...</div>

<img src="diagram.png" alt="Photosynthesis process diagram">
```

---

## 2. Git Workflow

### 2.1 Branch Strategy

```
main          ──────●──────────────●──────────────●─────
                     \            /              /
feature/xyz   ───────●──●──●─────                 /
fix/abc       ────────────────────────●──●──●───
chore/deps    ──────────────────────────────●────
```

| Branch | Base | Purpose | Lifetime |
|---|---|---|---|
| `main` | — | Production-ready code | Permanent |
| `feature/*` | `main` | New features | Until merged |
| `fix/*` | `main` | Bug fixes | Until merged |
| `chore/*` | `main` | Dependencies, config, docs | Until merged |
| `experiment/*` | `main` | Research spikes | Discard or rebase |

### 2.2 Commit Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

#### Types
| Type | Usage | Example |
|---|---|---|
| `feat` | New feature | `feat(api): add quiz result persistence` |
| `fix` | Bug fix | `fix(static): correct Flask static folder path` |
| `chore` | Maintenance | `chore(deps): bump flask from 3.0.0 to 3.1.0` |
| `docs` | Documentation | `docs(roadmap): add Phase 5 PWA planning` |
| `refactor` | Code change without functionality change | `refactor(provider): extract AI provider interface` |
| `test` | Adding or updating tests | `test(api): add rate limit integration tests` |
| `style` | Formatting, linting | `style(js): fix semicolons and quotes` |
| `perf` | Performance improvement | `perf(cache): add in-memory response cache` |
| `security` | Security fix | `security(auth): rotate exposed API key` |

#### Commit Examples

```bash
# Good
git commit -m "feat(db): add chat message persistence"
git commit -m "fix(static): correct Flask static_folder path from '../frontend' to '.'"
git commit -m "chore: add .gitignore and .env.example"
git commit -m "test(api): add integration tests for all 6 endpoints"

# Bad — too vague
git commit -m "fix stuff"
git commit -m "update"
git commit -m "wip"
```

#### Commit Body
Use the body for complex changes that need explanation:

```
feat(auth): implement JWT session management

- Access tokens expire after 15 minutes
- Refresh tokens use rotation (new token issued on each refresh)
- Tokens stored in httpOnly cookies for XSS protection

Closes #42
```

### 2.3 Pull Request Process

1. Create a branch from `main`: `git checkout -b feature/my-feature`
2. Make changes with conventional commits
3. Run tests locally: `pytest` + `npm test` (if applicable)
4. Push branch: `git push origin feature/my-feature`
5. Open PR against `main` with:
   - **Title:** Conventional commit style (e.g., `feat(db): add chat persistence`)
   - **Description:** What changed, why, how to test
   - **Closes:** References to related issues
6. Wait for CI to pass (GitHub Actions)
7. Squash-merge to `main` (keeps history clean)
8. Delete the feature branch

### 2.4 PR Template

```markdown
## Description
<!-- Brief description of what this PR does -->

## Type of Change
- [ ] feat — New feature
- [ ] fix — Bug fix
- [ ] refactor — Code restructuring
- [ ] test — Test changes
- [ ] docs — Documentation
- [ ] chore — Dependencies, config

## How Has This Been Tested?
- [ ] pytest (backend unit/integration)
- [ ] Manual testing in browser
- [ ] Playwright E2E (if applicable)

## Checklist
- [ ] My code follows the project style guidelines
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing tests pass locally
- [ ] I have updated documentation (README, API docs, etc.)
- [ ] My changes generate no new warnings

## Screenshots (if UI changes)
```

---

## 3. Testing Strategy

### 3.1 Test Pyramid

```
        ╱╲
       ╱  ╲
      ╱ E2E╲          Playwright — critical user flows (5-10 tests)
     ╱──────╲
    ╱Integration╲      pytest — API endpoints with Flask test client (15-20 tests)
   ╱──────────────╲
  ╱   Unit Tests    ╲   pytest — StudyAssistant, FSRS, validation (25-30 tests)
 ╱────────────────────╲
```

### 3.2 Backend Testing (pytest)

#### Test File Structure

```
tests/
├── conftest.py           # Shared fixtures (app, client, db)
├── test_assistant.py     # StudyAssistant unit tests
├── test_api.py           # Flask endpoint integration tests
├── test_validation.py    # Input validation tests
├── test_db.py            # Database CRUD tests
├── test_rate_limit.py    # Rate limiter tests
├── test_sanitize.py      # HTML sanitization tests
└── fixtures/
    ├── sample_quiz.json  # Sample quiz response for mocking
    └── sample_chat.json  # Sample chat response for mocking
```

#### conftest.py

```python
import pytest
from app import app as flask_app

@pytest.fixture
def app():
    """Create application context for testing."""
    flask_app.config.update({
        "TESTING": True,
    })
    yield flask_app

@pytest.fixture
def client(app):
    """Flask test client for API endpoint tests."""
    return app.test_client()

@pytest.fixture
def runner(app):
    """CLI runner for testing Flask CLI commands."""
    return app.test_cli_runner()
```

#### Test Examples

```python
# test_assistant.py
class TestStudyAssistant:
    def test_explain_concept_returns_expected_keys(self, assistant):
        result = assistant.explain_concept("photosynthesis", "beginner")
        assert result["success"] is True
        assert "explanation" in result
        assert "formatted" in result
        assert len(result["explanation"]) > 0

    def test_explain_concept_invalid_level_defaults_to_beginner(self, assistant):
        result = assistant.explain_concept("gravity", "expert")
        assert result["success"] is True

    def test_generate_quiz_fallback_on_bad_json(self, assistant, monkeypatch):
        def mock_bad_response(*args, **kwargs):
            return "Not valid JSON at all"
        monkeypatch.setattr(assistant, 'call_puter_ai', mock_bad_response)
        result = assistant.generate_quiz("math", 5, "easy")
        assert result["success"] is True
        assert len(result["quiz"]["questions"]) == 1  # Fallback question


# test_api.py
class TestAPIEndpoints:
    def test_health_endpoint(self, client):
        response = client.get('/api/health')
        assert response.status_code == 200
        data = response.get_json()
        assert data["status"] == "healthy"

    def test_explain_missing_topic(self, client):
        response = client.post('/api/explain', json={})
        assert response.status_code == 400
        data = response.get_json()
        assert data["success"] is False
        assert "Topic is required" in data["error"]

    def test_explain_valid_request(self, client, monkeypatch):
        def mock_explain(*args, **kwargs):
            return {"success": True, "explanation": "Test explanation", "formatted": "<p>Test</p>"}
        monkeypatch.setattr('app.assistant.explain_concept', mock_explain)
        response = client.post('/api/explain', json={
            "topic": "photosynthesis",
            "level": "beginner"
        })
        assert response.status_code == 200
        data = response.get_json()
        assert data["explanation"] == "Test explanation"
```

#### Coverage Target

| Metric | Target | Enforcement |
|---|---|---|
| Overall coverage | ≥ 75% | CI fails if below threshold |
| API endpoint coverage | 100% | Every endpoint tested (success + error) |
| Validation logic | 100% | All boundary conditions tested |
| Database operations | 90% | CRUD for all tables |
| Provider abstraction | 80% | Each provider (Puter, Ollama, Mock) tested |

```bash
# Run tests with coverage
pytest --cov=app --cov=db --cov=providers --cov-report=term-missing

# Run a specific test file
pytest tests/test_api.py -v

# Run tests matching a keyword
pytest -k "rate_limit"
```

### 3.3 Frontend Testing

Currently, the frontend has no automated test framework. As the JS grows, introduce:

1. **Manual testing** — ensure all flows work before each PR
2. **Playwright E2E** — when Phase 6 adds Playwright, write tests for:

```
e2e/
├── explain.spec.js      # Explain flow: enter topic, select level, verify output
├── quiz.spec.js          # Quiz flow: generate, select answer, check score
├── summarize.spec.js     # Summarize flow: paste notes, verify summary
├── chat.spec.js          # Chat flow: send message, verify response, check history
├── image.spec.js         # Image flow: enter prompt, verify image loads
├── theme.spec.js         # Theme toggle: switch light/dark, verify persistence
├── rate-limit.spec.js    # Rate limit: spam requests, verify 429 toast
└── offline.spec.js       # Offline (PWA): go offline, verify fallback
```

```javascript
// Example Playwright test (explain.spec.js)
const { test, expect } = require('@playwright/test');

test('user can get an explanation', async ({ page }) => {
    await page.goto('http://localhost:5000');
    
    // Fill in topic
    await page.fill('#topic', 'photosynthesis');
    
    // Select level
    await page.selectOption('#level', 'beginner');
    
    // Click explain button
    await page.click('#explain-btn');
    
    // Wait for result
    await page.waitForSelector('#explain-output p', { timeout: 15000 });
    
    // Verify content
    const content = await page.textContent('#explain-output');
    expect(content.length).toBeGreaterThan(20);
});
```

### 3.4 When to Write Tests

| Scenario | Test type | Must have? |
|---|---|---|
| New API endpoint | Integration + Unit | ✅ Required |
| New utility function | Unit | ✅ Required |
| Bug fix | Unit (regression test) | ✅ Required before merge |
| Database schema change | Integration | ✅ Required |
| Frontend flow change | Manual + eventual E2E | 🟡 Recommended |
| Documentation only | None | ❌ Not needed |

---

## 4. Code Review Checklist

### 4.1 Security

- [ ] **No secrets committed**: API keys, passwords, tokens must use environment variables
- [ ] **Input validated**: All user inputs checked for length, type, allowed values
- [ ] **Output sanitized**: AI output passes through `bleach.clean()` before `innerHTML`
- [ ] **XSS prevented**: `escapeHtml()` used for all user content in JS
- [ ] **SQL injection**: Parameterized queries (not f-strings) for SQL
- [ ] **Rate limiting**: New endpoints decorated with `@rate_limit`
- [ ] **CORS scoped**: If new routes added, ensure CORS is appropriately restricted
- [ ] **No `eval()`**: Never use `eval()` or `new Function()`

```python
# Good — parameterized SQL
cursor.execute(
    "INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)",
    (session_id, role, content)
)

# Bad — SQL injection risk
cursor.execute(f"INSERT INTO chat_messages VALUES ('{session_id}', '{role}', '{content}')")
```

### 4.2 Performance

- [ ] **N+1 queries**: Check for queries inside loops
- [ ] **Indexes**: New query patterns have appropriate database indexes
- [ ] **Caching**: Repeated expensive operations cached (in-memory or DB)
- [ ] **Bundle size**: New JS dependencies assessed for size impact
- [ ] **Lazy loading**: Images use `loading="lazy"` attribute
- [ ] **Memory leaks**: Event listeners cleaned up, intervals cleared
- [ ] **Timeout**: External API calls have appropriate timeout values

### 4.3 Accessibility

- [ ] **Labels**: All form inputs have associated `<label>` elements
- [ ] **ARIA**: Dynamic content areas have `aria-live` regions
- [ ] **Keyboard**: All interactive elements are keyboard-accessible
- [ ] **Contrast**: Color combinations meet WCAG AA contrast ratio (4.5:1)
- [ ] **Touch targets**: Interactive elements ≥ 48×48px on mobile
- [ ] **Focus indicators**: Visible focus rings for keyboard navigation

### 4.4 Maintainability

- [ ] **Tests included**: New logic has corresponding tests
- [ ] **No dead code**: Unused functions, variables, imports removed
- [ ] **No debugging artifacts**: `console.log()`, `print()`, `import pdb` removed
- [ ] **Error messages helpful**: User-facing errors explain what happened and what to do
- [ ] **Magic strings extracted**: Repeated string literals are named constants
- [ ] **Single responsibility**: Functions do one thing
- [ ] **Docstrings present**: Public functions documented with Google style

### 4.5 Checklist Application

```markdown
## Review Checklist

- [x] Security: all inputs validated, outputs sanitized
- [x] Performance: no N+1 queries, API calls have timeouts
- [x] Accessibility: labels present, keyboard navigable
- [x] Maintainability: tests pass, no dead code, docstrings OK
- [x] Documentation: README/API docs updated if endpoints changed
```

---

## 5. Documentation Standards

### 5.1 Python Docstrings (Google Style)

```python
def generate_quiz(self, topic: str, num_questions: int = 5,
                  difficulty: str = "medium") -> dict:
    """Generate multiple-choice quiz questions on a topic.
    
    Uses the AI provider to create quiz questions. If the AI response
    can't be parsed as JSON, returns a fallback single-question quiz.
    
    Args:
        topic: The quiz topic (2–200 characters).
        num_questions: Number of questions (1–10, clamped).
        difficulty: One of "easy", "medium", "hard".
        
    Returns:
        dict with keys:
            - success (bool): Always True (graceful degradation).
            - quiz (dict): {topic, questions[]} with question objects.
            
    Example:
        >>> assistant = StudyAssistant()
        >>> result = assistant.generate_quiz("Python", 3, "easy")
        >>> result["success"]
        True
        >>> len(result["quiz"]["questions"])
        3
    """
```

### 5.2 JavaScript JSDoc

```javascript
/**
 * Make an API call to the StudyAI backend.
 *
 * Handles loading state, rate limiting, and error display.
 *
 * @param {string} endpoint - API path (e.g., '/explain')
 * @param {Object} data - Request body as a plain object
 * @param {string} [loadingElementId] - ID of loading spinner element
 * @returns {Promise<Object|null>} Parsed response data or null on error
 *
 * @example
 * const result = await makeApiCall('/explain', { topic: 'physics' }, 'explain-loader');
 * if (result) {
 *     displayResult(result);
 * }
 */
async function makeApiCall(endpoint, data, loadingElementId) {
    // ...
}
```

### 5.3 README Updates

Update `README.md` when:

- New endpoint added (update the API endpoints table)
- New dependency added
- Environment variables added or changed
- Feature set changes significantly
- Configuration options change

### 5.4 Changelog

Follow [Keep a Changelog](https://keepachangelog.com/) format:

```markdown
# Changelog

## [0.2.0] - 2026-07-11

### Added
- SQLite database persistence for chat history and quiz results
- GET /api/chat/history endpoint for retrieving past conversations
- Session restore on page reload

### Changed
- Chat history now persists across server restarts
- Rate limit check returns X-RateLimit-* headers

### Fixed
- Flask static_folder path corrected from '../frontend' to '.'
- Duplicate "Rate Limiting" section in README removed

## [0.1.0] - 2026-06-27

### Added
- Initial MVP release
- Concept explanations with 3 difficulty levels
- Quiz generation with adjustable difficulty
- Note summarization
- Interactive chat with conversation history
- Educational image generation
- Dark mode support
- Rate limiting (30 req/min)
```

### 5.5 File Organization

```
study/
├── docs/                     # Project documentation
│   ├── ROADMAP.md           # Development roadmap
│   ├── GUIDELINES.md        # This file
│   ├── ARCHITECTURE.md      # System architecture (C4 model)
│   ├── API-SPEC.md          # API specification (OpenAPI-like)
│   ├── PRD.md               # Product requirements document
│   └── DATABASE.md          # Database schema documentation
├── migrations/               # SQL migration files
│   └── 001_initial_schema.sql
├── tests/                    # Test suite
│   ├── conftest.py
│   └── test_*.py
├── e2e/                      # Playwright E2E tests
│   └── *.spec.js
├── static/                   # PWA static assets
│   └── icons/
├── app.py                    # Flask application
├── db.py                     # Database connection manager
├── script.js                 # Frontend JavaScript
├── style.css                 # Stylesheet
├── index.html                # Main page
├── requirements.txt          # Production dependencies
├── requirements-dev.txt      # Development dependencies
├── .env.example              # Environment variable template
├── .gitignore
├── CHANGELOG.md
├── LICENSE
└── README.md
```

---

## 6. Environment Setup

### 6.1 Prerequisites

- **Python 3.10+** (check with `python3 --version`)
- **Git** (check with `git --version`)
- **pip** (check with `pip --version`)

### 6.2 Local Development Setup

```bash
# Clone the repository
git clone <repo-url>
cd study

# Create virtual environment
python3 -m venv venv
source venv/bin/activate   # Linux/macOS
# venv\Scripts\activate    # Windows

# Install production dependencies
pip install -r requirements.txt

# Install development dependencies
pip install -r requirements-dev.txt

# Copy environment template
cp .env.example .env

# Edit .env with your settings
# PORT=5000
# FLASK_DEBUG=True

# Run the application
python app.py

# Open in browser
# http://localhost:5000
```

### 6.3 `requirements.txt` (Production)

```txt
Flask==3.0.0
flask-cors==4.0.1
requests==2.32.0
bleach==6.1.0
python-dotenv==1.0.1
```

### 6.4 `requirements-dev.txt` (Development)

```txt
# Production dependencies (included for completeness)
-r requirements.txt

# Testing
pytest==8.0.0
pytest-cov==5.0.0

# Linting
flake8==7.0.0

# Optional: Playwright for E2E tests
# playwright==1.40.0

# Optional: Profiling
# py-spy==0.3.14
# snakeviz==2.2.0
```

### 6.5 Setting Up Ollama (for Phase 2)

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull a model (2GB download)
ollama pull llama3.2:3b

# Run Ollama server (starts automatically)
ollama serve

# Verify
curl http://localhost:11434/api/generate -d '{
    "model": "llama3.2:3b",
    "prompt": "Hello"
}'
```

### 6.6 Activate Virtual Environment

Always activate the virtual environment before working:

```bash
source venv/bin/activate   # Linux/macOS
# venv\Scripts\activate    # Windows

# Verify
which python    # Should show path inside venv/
```

### 6.7 Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Server port |
| `FLASK_DEBUG` | No | `False` | Enable debug mode |
| `FLASK_SECRET_KEY` | No | `os.urandom(24)` | Session signing key |
| `DATABASE_PATH` | No | `data/study.db` | SQLite database path |
| `OLLAMA_URL` | No | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | No | `llama3.2:3b` | Ollama model name |
| `SENTRY_DSN` | No | `None` | Sentry error tracking DSN |
| `MAILGUN_API_KEY` | No | `None` | Email service API key |
| `MAILGUN_DOMAIN` | No | `None` | Email sending domain |

---

## 7. Debugging & Profiling

### 7.1 Flask Debug Mode

```bash
# Enable debug mode
FLASK_DEBUG=True python app.py
```

This provides:
- **Auto-reload** on file changes (no manual restart)
- **Interactive debugger** in the browser on unhandled exceptions
- **Better error pages** with stack traces

> **Warning:** Never run debug mode in production. It exposes the debugger console.

### 7.2 Flask Development Server Tips

```bash
# Run on a different port
PORT=8080 python app.py

# Run with verbose logging
FLASK_DEBUG=True python app.py 2>&1 | head -100
```

### 7.3 Browser DevTools

For frontend debugging, use browser DevTools (F12):

| Tab | Use Case |
|---|---|
| **Console** | View `console.log()` output, test JS snippets |
| **Network** | Inspect API calls, check response times, view request/response bodies |
| **Elements** | Inspect DOM structure, test CSS changes live |
| **Application** | View localStorage, cookies, session storage, IndexedDB |
| **Sources** | Set breakpoints, step through JS code |
| **Lighthouse** | Run PWA, performance, accessibility audits |

#### Network Tab — Key Filter

```
Filter: /api/       # Show only API calls
Filter: -favicon    # Hide favicon requests
```

#### localStorage Inspection

```
Application → Local Storage → http://localhost:5000

Keys:
  theme        "dark" | "light"
  chatHistory  [{"text": "...", "sender": "user", "timestamp": ...}]
```

### 7.4 Python Debugging

#### Using `print()` (Simple)

```python
print(f"DEBUG: topic={topic}, level={level}")  # Simple debug output
print(f"DEBUG: AI response={response[:200]}...")  # Truncated for readability
```

#### Using `logging` (Recommended)

```python
import logging
logger = logging.getLogger(__name__)

# Different log levels
logger.debug("Entering explain_concept with topic=%s", topic)
logger.info("AI request sent to Puter.com (model=gpt-3.5-turbo)")
logger.warning("Rate limit hit for IP %s", request.remote_addr)
logger.error("Failed to parse quiz JSON: %s", str(e))

# In app.py, configure at startup
logging.basicConfig(
    level=logging.DEBUG if os.environ.get("FLASK_DEBUG") else logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)
```

#### Using `pdb` (Interactive)

```python
# Set a breakpoint
breakpoint()  # Python 3.7+

# Or use import pdb; pdb.set_trace()
```

Common pdb commands:

| Command | Description |
|---|---|
| `n` (next) | Execute next line |
| `s` (step) | Step into function call |
| `c` (continue) | Continue to next breakpoint |
| `p var_name` | Print variable value |
| `l` (list) | Show surrounding source code |
| `q` (quit) | Exit debugger |

### 7.5 Profiling Slow Endpoints

#### Using `cProfile` (Built-in)

```bash
# Profile a single request
python -m cProfile -o profile.stats app.py
# Then make a request, Ctrl+C, then:
python -m snakeviz profile.stats  # Visual flame graph
```

#### Using `py-spy` (Sampling Profiler)

```bash
# Install
pip install py-spy

# Profile a running Flask process
py-spy record -o profile.svg --pid $(pgrep -f "python app.py")
# Open profile.svg in browser
```

### 7.6 API Testing with curl

```bash
# Health check
curl http://localhost:5000/api/health | python3 -m json.tool

# Explain concept (with timing)
time curl -X POST http://localhost:5000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"topic": "quantum computing", "level": "beginner"}' | python3 -m json.tool

# Test rate limiting — send 35 rapid requests
for i in $(seq 1 35); do
  curl -s -X POST http://localhost:5000/api/explain \
    -H "Content-Type: application/json" \
    -d '{"topic": "test"}' | jq '. | if .rate_limited then "RATE_LIMITED" else "OK" end'
done
```

### 7.7 Common Debugging Scenarios

| Symptom | Likely Cause | Check |
|---|---|---|
| `404` on `/` | Static folder path wrong | `app.py:13` — verify `static_folder` |
| API returns HTML instead of JSON | Error in route handler | Flask debugger shows traceback |
| Chat history lost on reload | `localStorage` corrupted | Application → Local Storage → Delete `chatHistory` |
| Theme resets on page load | `localStorage` key misspelled | Check `'theme'` vs `'Theme'` |
| CSS not updating | Browser cache | Hard reload: `Ctrl+Shift+R` |
| AI responses slow | Puter.com latency or rate limit | Check Network tab timing; try with Ollama |
| Quiz JSON parsing error | AI returned malformed JSON | Add `print(response)` in `generate_quiz()` |

---

## 8. Contribution Workflow

### 8.1 Full Workflow Diagram

```
1. IDENTIFY       2. CREATE        3. DEVELOP       4. REVIEW        5. MERGE         6. DEPLOY
   ────────          ──────           ───────          ──────           ─────            ──────

   Issue/Bug        Branch off       Conventional     Open PR          Squash-merge     Auto-deploy
   → Feature        main             commits          → Tag reviewers  to main          to production
       │                │                │                  │               │                │
       v                v                v                  v               v                v
   [GitHub         git checkout     feat(scope):      PR template      git merge         Railway/
   Issue]          -b feature/xyz   description       checklist        --squash          Fly.io
```

### 8.2 Step-by-Step

#### Step 1: Identify
- Check if an existing issue covers the work
- If not, create a GitHub Issue describing:
  - What needs to be done
  - Why it's needed
  - Acceptance criteria
  - Effort estimate (small/medium/large)

#### Step 2: Branch

```bash
# Always branch from latest main
git checkout main
git pull origin main
git checkout -b feature/my-feature
```

#### Step 3: Develop

```bash
# Make changes with regular commits
git add -A
git commit -m "feat(db): add chat_message table schema"
git commit -m "feat(db): implement chat persistence in DB layer"

# Push regularly
git push origin feature/my-feature
```

#### Step 4: Review

```bash
# Open PR via GitHub UI
# Fill in PR template
# Tag for review
```

#### Step 5: Merge

```bash
# After CI passes and review approved:
# Use GitHub "Squash and merge"
# Delete branch after merge
```

#### Step 6: Deploy

- Merging to `main` triggers auto-deploy (GitHub Actions → Railway/Fly.io)
- Monitor Sentry for post-deploy errors
- Verify key flows in production

### 8.3 When to Create an Issue

Create a GitHub Issue before writing code if:

- The change takes more than 2 hours
- The change affects multiple files
- The change could break existing functionality
- The change adds a new dependency
- The change alters the database schema

Don't create an issue for:

- Typo fixes
- One-line refactors
- Documentation updates
- Dependency bumps

### 8.4 Issue Labels

| Label | Meaning | Color |
|---|---|---|
| `bug` | Something isn't working | `#d73a4a` |
| `enhancement` | New feature or improvement | `#a2eeef` |
| `good first issue` | Good for newcomers | `#7057ff` |
| `help wanted` | Extra attention needed | `#008672` |
| `question` | Further information needed | `#d876e3` |
| `security` | Security-related | `#000000` |
| `documentation` | Documentation improvement | `#0075ca` |
| `tech debt` | Refactoring needed | `#f9d71c` |

---

## 9. Security Guidelines

### 9.1 API Keys & Secrets

- **Never commit API keys** to the repository
- All secrets go in `.env` (which is in `.gitignore`)
- Use `.env.example` as a template with placeholder values
- Rotate any accidentally exposed keys immediately

```bash
# Check for accidental secret commits
git log --diff-filter=A --name-only -- .env
git log -p -S "API_KEY"  # Search for deleted secrets in history
```

### 9.2 Input Validation

All user inputs must be validated on the server:

```python
# String validation
valid, error = validate_topic(topic)
if not valid:
    return jsonify({"success": False, "error": error})

# Numeric clamping
num_questions = min(max(int(num_questions), 1), 10)

# Enum validation
if difficulty not in ALLOWED_DIFFICULTIES:
    difficulty = "medium"
```

### 9.3 Output Sanitization

All AI-generated content must be sanitized before rendering in the browser:

```python
# Server-side: bleach for HTML allowed tags
from bleach import clean
sanitized = clean(ai_output, tags=['p', 'strong', 'em', 'br', 'ul', 'ol', 'li'], strip=True)

# Client-side: escape user content
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
```

### 9.4 HTTP Headers

```python
@app.after_request
def add_security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    response.headers['Content-Security-Policy'] = CSP_POLICY
    return response
```

### 9.5 SQL Injection Prevention

```python
# ✅ SAFE: Parameterized queries
cursor.execute(
    "SELECT * FROM users WHERE email = ?",
    (email,)
)

# ❌ UNSAFE: String formatting
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")

# ✅ SAFE: SQLite placeholders
cursor.executemany(
    "INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)",
    messages
)
```

### 9.6 Rate Limiting

- All API endpoints (except `/api/health`) must be rate-limited
- Current limit: 30 requests/minute per IP
- Always return `retry_after` and `rate_limited` fields on 429 responses
- Frontend must handle 429 responses gracefully (show countdown toast)

---

## 10. AI Agent Instructions

This section is specifically for AI coding agents (like OpenCode) working on this repository.

### 10.1 Before Making Changes

1. **Map first** — Always run `tree -L 2` or use `code_tree` MCP to understand project structure before editing
2. **Read relevant files** — Read the file(s) you'll modify before making changes
3. **Check AGENTS.md** — Follow the project-specific guidelines
4. **Check GUIDELINES.md** — This file contains detailed conventions

### 10.2 Code Change Rules

1. **Prefer editing existing files** — Do not create new files unless explicitly requested
2. **One edit at a time** — Make focused, atomic changes
3. **No emojis in code** — Unless the user explicitly requests them
4. **Conventional commits** — Use `type(scope): description` format for commit messages
5. **Test before committing** — Run `pytest` or verify manually before finalizing

### 10.3 Documentation Changes

1. Update `README.md` when adding endpoints, changing config, or adding features
2. Update `CHANGELOG.md` with significant changes
3. Keep `AGENTS.md` and `GUIDELINES.md` in sync with actual project practice
4. Never create documentation files unless explicitly requested

### 10.4 Anti-Patterns to Avoid

| Anti-pattern | Why | Do instead |
|---|---|---|
| Blind `cat` on large files | Kills context window | Use `code_tree` or targeted `grep` |
| Loading all skills at once | Context waste | Load only the relevant skill |
| More than 5 chained tools | Context drift, token bloat | Check state and summarize |
| Making the same error 3+ times | Indicates wrong approach | Output `STUCK: [reason]` and wait |
| Hardcoding secrets | Security risk | Always use environment variables |

### 10.5 API Style Rules for Agents

```python
# All responses must use this structure
{
    "success": True,        # Always present
    "data": { ... },       # On success
    "error": "message",    # On error
    "code": "ERROR_CODE",  # On error (machine-readable)
}
```

### 10.6 When to Ask for Help

- When the task requires creating new files (unusual for this project)
- When modifying the database schema beyond what's documented
- When adding external service integrations (email, auth, payment)
- When uncertain about the expected behavior

---

> **Document Maintainer:** Ravi  
> **Next Review:** After Phase 1 implementation or significant workflow changes  
> **Changelog:** See [CHANGELOG.md](../CHANGELOG.md)
