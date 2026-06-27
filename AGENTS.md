# AGENTS.md - Study AI Assistant

This file provides guidelines for AI coding agents working in this repository.

## Project Overview

**StudyAI** is an AI-powered study assistant web application with a Python Flask backend and vanilla JavaScript frontend.

### Tech Stack
- **Backend**: Python 3 + Flask + Flask-CORS + Requests
- **Frontend**: Vanilla HTML/CSS/JavaScript (no build tools)
- **AI Provider**: Puter.com API (free, no API key required)
- **Styling**: CSS with CSS variables, Font Awesome icons

### Directory Structure
```
study/
├── app.py           # Flask backend API server
├── index.html      # Single-page frontend
├── style.css       # All CSS styles
├── script.js       # Frontend JavaScript logic
├── requirements.txt  # Python dependencies
└── .env            # Environment variables (optional)
```

## Build/Lint/Test Commands

### Python Backend
```bash
# Install dependencies
pip install -r requirements.txt

# Run development server
python app.py

# Run on custom port
PORT=8080 python app.py
```

### Frontend
The frontend is served by the Flask backend. To view changes:
1. Ensure Flask is running (`python app.py`)
2. Open `http://localhost:5000` in browser

No build step required for frontend - files are served directly.

### Manual Testing
```bash
# Test API health endpoint
curl http://localhost:5000/api/health

# Test explain endpoint
curl -X POST http://localhost:5000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"topic": "photosynthesis", "level": "beginner"}'
```

## Code Style Guidelines

### Python (app.py)

**Imports**
- Standard library first, then third-party (Flask, requests)
- One import per line
- Group by: stdlib → third-party → local

**Formatting**
- 4-space indentation (no tabs)
- Line length: 100 characters max
- Use implicit string concatenation for multi-line strings
- Add trailing commas in multi-line data structures

**Naming Conventions**
- `snake_case` for functions, variables, and methods
- `PascalCase` for classes
- `SCREAMING_SNAKE_CASE` for constants
- Descriptive names: `check_rate_limit`, not `chk_rl`

**Functions**
- Use type hints where beneficial
- Document complex logic with docstrings
- Keep functions focused (single responsibility)

**Error Handling**
```python
try:
    # code that may fail
except SomeSpecificError as e:
    # handle specific error
except Exception as e:
    # handle unexpected errors
    return {"success": False, "error": str(e)}
```

**API Responses**
- Always return JSON with `success` field
- Include user-friendly error messages
- Use appropriate HTTP status codes

### JavaScript (script.js)

**Formatting**
- 4-space indentation
- Single quotes for strings
- Semicolons required
- Space after keywords: `if ()` not `if()`

**Naming**
- `camelCase` for variables and functions
- `PascalCase` for constructor functions/classes
- Descriptive names: `handleFileUpload`, not `handleFile`

**Async/Await**
```javascript
async function handleSubmit() {
    try {
        const result = await makeApiCall(endpoint, data);
        if (result) {
            displayResult(result);
        }
    } catch (error) {
        showError(error.message);
    }
}
```

**DOM Manipulation**
- Cache DOM elements at function scope
- Use `classList` for adding/removing classes
- Always escape user content with `escapeHtml()`

**Event Listeners**
```javascript
element.addEventListener('click', () => {
    handleAction();
});
```

### CSS (style.css)

**Formatting**
- 4-space indentation
- One property per line in rules
- Alphabetize properties within rules

**Naming**
- Use kebab-case for class names: `.quiz-container`, `.chat-messages`
- Use descriptive names reflecting content, not appearance

**Variables**
- Define all colors/spacing in `:root` at top
- Use meaningful names: `--primary` not `--blue`

**Selectors**
- Prefer class selectors over element selectors
- Keep specificity low
- Group related styles together

### HTML (index.html)

**Structure**
- Use semantic HTML5 elements (`<nav>`, `<main>`, `<section>`, `<footer>`)
- Include `alt` attributes on images
- Use `aria-*` attributes for accessibility

**Script Loading**
```html
<script src="script.js" defer></script>
```

## API Design

### Response Format
All API endpoints return JSON with this structure:
```json
{
    "success": true,
    "data": { ... }
}
```

On error:
```json
{
    "success": false,
    "error": "User-friendly error message"
}
```

### Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Health check |
| POST | `/api/explain` | Explain a concept |
| POST | `/api/quiz` | Generate quiz questions |
| POST | `/api/summarize` | Summarize notes |
| POST | `/api/chat` | Interactive chat |
| POST | `/api/generate_image` | Generate study image |

### Rate Limiting
- 30 requests per minute per user (IP-based)
- Returns `429` with `retry_after` on limit exceeded

## Security Guidelines

- Never expose API keys in frontend code
- Sanitize all user input before displaying
- Use `escapeHtml()` for all user-generated content
- Validate request payloads on backend
- Keep dependencies updated

## Common Tasks

### Adding a New API Endpoint
1. Add method to `StudyAssistant` class in `app.py`
2. Create Flask route with validation
3. Add corresponding frontend function in `script.js`
4. Add UI element in `index.html`
5. Add styles in `style.css` if needed

### Modifying Styles
1. Check `:root` variables first for theming
2. Use existing utility classes when possible
3. Keep responsive styles in media queries at file end

## Notes

- The AI provider (Puter.com) is free and requires no API key
- Rate limiting is in-memory (resets on server restart)
- No database - all state is ephemeral
- Frontend is a single HTML file with inline templates

---
## 💾 Session Memory Ledger — Last Updated: 2026-06-27

### [2026-06-27 13:30] — StudyAI Architecture Documentation Suite (Full PRD + Blueprint)
- **State**: Success — All 8 documents generated (7,061 lines / 268KB total)
- **MCP Data Used**: code_tree (AST analysis), grep_app (pattern research), websearch (Puter.com API docs)
- **Agency Agents Deployed**:
  - @product-manager → PRD.md (outcome-focused, 555 lines)
  - @software-architect + @backend-architect + @frontend-developer → ARCHITECTURE.md (C4 model, ADRs, 1,073 lines)
  - @technical-writer + @api-tester → API-SPEC.md (OpenAPI-style, 819 lines)
  - @database-optimizer → DATABASE.md (8 tables, indexes, migrations, 776 lines)
  - @project-shepherd + @senior-developer → ROADMAP.md + GUIDELINES.md (16-week plan, 2,131 lines combined)
  - @devops-automator → DEPLOYMENT.md (Docker/CI/CD/VPS, 1,120 lines)
  - @security-engineer → SECURITY.md (STRIDE, hardening, 587 lines)
- **Architectural Decision**: Documents created using agency agent templates and patterns; docs/ directory created with README.md index
- **Documents Created**:
  | Doc | Lines | Purpose |
  |-----|-------|---------|
  | PRD.md | 555 | Product vision, personas, OKRs, launch plan |
  | ARCHITECTURE.md | 1,073 | C4 model, ADRs, data flow, quality attributes |
  | API-SPEC.md | 819 | Full endpoint specification with examples |
  | DATABASE.md | 776 | 8-table schema, indexes, query patterns |
  | ROADMAP.md | 734 | 7-phase, 16-week build plan |
  | GUIDELINES.md | 1,397 | Code style, testing, git workflow |
  | DEPLOYMENT.md | 1,120 | Docker, CI/CD, VPS/PaaS, monitoring |
  | SECURITY.md | 587 | STRIDE threat model, hardening checklist |
- **Key Findings from Audit**:
  - ✅ Flask backend (431 lines) — clean, 6 endpoints, rate-limited
  - ✅ Vanilla JS frontend (717 lines) — responsive, dark mode, quiz engine
  - ❌ No git repo — needs initialization
  - ⚠️ Dead GEMINI_API_KEY in .env — needs cleanup
  - ⚠️ Static folder path `../frontend` — should be `.` since files co-located
  - ⚠️ No tests, no database, no auth
- **Next Turn Directive**: Proceed to Phase 0 implementation — git init, .env cleanup, static path fix. Or pick any phase from the ROADMAP to start building.
