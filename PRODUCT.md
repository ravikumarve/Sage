# StudyAI — Product Context

## Scene

A college student in a dim dorm room at 11pm, laptop open, trying to understand oxidative phosphorylation before tomorrow's biochemistry exam. They've reread the same paragraph four times. They open StudyAI, type "explain oxidative phosphorylation like I'm 10," and get a clear, conversational breakdown with a follow-up quiz. Fifteen minutes later they can explain it to their roommate. The interface fades into the background; the learning is the experience.

## North Star

**Every session ends with the student one notch more confident than when they started.**

## Core Flows

### Flow 1: Explain a Concept
1. Student types a topic (e.g., "quantum entanglement")
2. Selects level: Beginner / Intermediate / Advanced
3. Receives AI explanation with formatting (bold key terms, paragraph breaks)
4. Can copy explanation or immediately generate a quiz on the same topic

### Flow 2: Generate a Quiz
1. Student enters a topic + selects question count (1–10) + difficulty
2. AI returns multiple-choice questions with 4 options each
3. Student selects answers; gets instant correct/incorrect feedback
4. "Check All" reveals score; "Reset" retakes
5. Explanation shown for each answer after attempt

### Flow 3: Summarize Notes
1. Student pastes notes or uploads a `.txt` file
2. AI returns condensed summary with key concepts and study tips
3. Copy button for export

### Flow 4: Chat Assistant
1. Student types any study question in natural language
2. AI responds conversationally (2-3 sentences, helpful tone)
3. Chat history persists per session (localStorage)
4. Suggestion buttons for common intents

### Flow 5: Generate Study Image
1. Student describes a visual aid (e.g., "photosynthesis diagram")
2. AI generates an educational illustration
3. Download or regenerate

## Users

| Persona | Context | Need |
|---------|---------|------|
| College student | Cramming at night, multiple subjects | Quick explanations, self-testing |
| High schooler | Homework help, exam prep | Simple language, engaging format |
| Self-learner | Curiosity-driven, no deadline | Depth, follow-up exploration |

## Constraints

- **CPU-only host**: No heavy local ML. AI calls go to external API.
- **Free tier**: Puter.com API, no API key required. Must work without user spending.
- **No build step**: Vanilla HTML/CSS/JS. Served directly by Flask.
- **Rate limited**: 30 requests/minute/IP. Must feel generous within that.
- **Stateless MVP**: No persistent database (yet). Chat lives in localStorage only.

## Quality Targets

| Attribute | Target |
|-----------|--------|
| First meaningful paint | < 1.5s |
| API response (explain) | < 8s (AI generation dominates) |
| Time to first quiz answer | < 3 clicks from page load |
| Dark mode toggle | Instant, no flash |
| Rate limit UX | Never confusing — toast explains exactly when it resets |
| Layout stability | Zero CLS on font load |
