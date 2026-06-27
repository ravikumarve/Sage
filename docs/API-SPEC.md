# StudyAI API Specification

> **Version:** 1.0.0
> **Status:** Draft — currently unversioned (`/api/`), planned migration to `/api/v1/`
> **Last Updated:** 2026-06-27

---

## Table of Contents

1. [Base URL](#1-base-url)
2. [Authentication & API Keys](#2-authentication--api-keys)
3. [Standard Response Format](#3-standard-response-format)
4. [Error Codes & Error Response Format](#4-error-codes--error-response-format)
5. [Rate Limiting](#5-rate-limiting)
6. [Versioning Strategy](#6-versioning-strategy)
7. [Endpoint Specifications](#7-endpoint-specifications)
    - 7.1 [GET /api/health — Health Check](#71-get-apihealth--health-check)
    - 7.2 [POST /api/explain — Explain Concept](#72-post-apiexplain--explain-concept)
    - 7.3 [POST /api/quiz — Generate Quiz](#73-post-apiquiz--generate-quiz)
    - 7.4 [POST /api/summarize — Summarize Notes](#74-post-apisummarize--summarize-notes)
    - 7.5 [POST /api/chat — Interactive Chat](#75-post-apichat--interactive-chat)
    - 7.6 [POST /api/generate_image — Generate Image](#76-post-apigenerate_image--generate-image)
8. [Pagination Pattern](#8-pagination-pattern)
9. [Webhook Pattern](#9-webhook-pattern)
10. [Appendix: HTTP Status Code Usage](#10-appendix-http-status-code-usage)

---

## 1. Base URL

| Environment | URL |
|-------------|-----|
| **Development** | `http://localhost:5000` |
| **Production** | `https://api.studyai.example.com` (TBD) |

All endpoints are prefixed with `/api/`. Future endpoints will use `/api/v1/`.

---

## 2. Authentication & API Keys

### Current State

The API does **not** currently require authentication. Requests from any origin are accepted via CORS (`*`).

### Planned Authentication

API key authentication will be introduced via the `Authorization` header:

```
Authorization: Bearer sage_live_api_key_placeholder
```

#### Key Types

| Key Type | Prefix | Scope |
|----------|--------|-------|
| **Secret Key** | `sage_secret_` | Server-side — full access |
| **Publishable Key** | `sage_pub_` | Server-side — restricted scope |
| **Test Key** | `sage_test_` | Sandbox — no rate limit penalties |

#### Authentication Error

```json
{
    "success": false,
    "error": "Authentication required. Provide an API key in the Authorization header.",
    "code": "AUTH_REQUIRED"
}
```

Status: **401 Unauthorized**

---

## 3. Standard Response Format

### Success Envelope

```json
{
    "success": true,
    "data": { ... }
}
```

### Error Envelope

```json
{
    "success": false,
    "error": "Human-readable error message",
    "code": "ERROR_CODE"
}
```

### Fields

| Field | Type | Always Present | Description |
|-------|------|----------------|-------------|
| `success` | `boolean` | Yes | Indicates whether the request succeeded |
| `data` | `object` | On success | Contains the response payload |
| `error` | `string` | On error | Human-readable error description |
| `code` | `string` | On error | Machine-readable error code |
| `retry_after` | `number` | On 429 | Seconds to wait before retrying |
| `rate_limited` | `boolean` | On 429 | Always `true` when rate limited |

---

## 4. Error Codes & Error Response Format

### Standard Error Codes

| HTTP Status | Code | Meaning |
|-------------|------|---------|
| `400` | `BAD_REQUEST` | Invalid JSON body or missing required field |
| `400` | `VALIDATION_ERROR` | Field failed validation (too short, too long, wrong type) |
| `401` | `AUTH_REQUIRED` | No API key provided |
| `403` | `FORBIDDEN` | API key lacks permission |
| `404` | `NOT_FOUND` | Resource does not exist |
| `429` | `RATE_LIMITED` | Rate limit exceeded |
| `500` | `INTERNAL_ERROR` | Unexpected server error |
| `502` | `UPSTREAM_ERROR` | AI provider returned an error |
| `504` | `UPSTREAM_TIMEOUT` | AI provider request timed out |

### Validation Error Detail

```json
{
    "success": false,
    "error": "Topic must be between 2 and 200 characters",
    "code": "VALIDATION_ERROR",
    "field": "topic",
    "constraint": "length"
}
```

---

## 5. Rate Limiting

### Limit

**30 requests per minute** per IP address (or per API key when authenticated).

### Headers

Every response includes:

| Header | Type | Example | Description |
|--------|------|---------|-------------|
| `X-RateLimit-Limit` | `integer` | `30` | Max requests per window |
| `X-RateLimit-Remaining` | `integer` | `27` | Requests left in current window |
| `X-RateLimit-Reset` | `integer` | `1687888800` | Unix timestamp when the window resets |

### 429 Response

```json
{
    "success": false,
    "error": "Please wait 45 seconds.",
    "code": "RATE_LIMITED",
    "retry_after": 45,
    "rate_limited": true
}
```

**Status:** `429 Too Many Requests`
**Retry-After header:** `45`

### Current Limitations

- Rate limiting is **in-memory** (resets on server restart).
- The window is a sliding 60-second window.
- Planned: persistent rate limiting via database with configurable tiers.

---

## 6. Versioning Strategy

### URL-Based Versioning

Current: `POST /api/explain`

Future: `POST /api/v1/explain`

The unversioned `/api/` path will mirror the latest stable version for a deprecation window, then be removed.

### Version Lifecycle

| Phase | Prefix | Status |
|-------|--------|--------|
| Current (unversioned) | `/api/` | Active — will be aliased to `/api/v1/` |
| v1 | `/api/v1/` | Planned — initial stable release |
| v2 | `/api/v2/` | Future — breaking changes |

### Changelog

| Version | Date | Changes |
|---------|------|---------|
| v1 (planned) | TBD | Initial stable spec with authentication |

---

## 7. Endpoint Specifications

---

### 7.1 GET /api/health — Health Check

Returns the service status and AI provider information.

#### Request

```
GET /api/health
```

No request body required.

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "status": "healthy",
        "service": "Study AI Assistant",
        "ai_provider": "Puter.com (Free)"
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.status` | `string` | Service status (`"healthy"`) |
| `data.service` | `string` | Service name |
| `data.ai_provider` | `string` | Upstream AI provider identifier |

#### Error Codes

| Code | When |
|------|------|
| `INTERNAL_ERROR` | Server is running but health check logic failed |

#### Example

```bash
curl http://localhost:5000/api/health
```

---

### 7.2 POST /api/explain — Explain Concept

Generates a beginner-friendly explanation of a given topic at a specified difficulty level.

#### Request

```
POST /api/explain
Content-Type: application/json
```

#### Request Body Schema

```json
{
    "type": "object",
    "required": ["topic"],
    "properties": {
        "topic": {
            "type": "string",
            "minLength": 2,
            "maxLength": 200,
            "description": "The concept to explain"
        },
        "level": {
            "type": "string",
            "enum": ["beginner", "intermediate", "advanced"],
            "default": "beginner",
            "description": "Target knowledge level"
        }
    }
}
```

#### Request Example

```json
{
    "topic": "photosynthesis",
    "level": "beginner"
}
```

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "explanation": "Photosynthesis is how plants make their own food...",
        "formatted": "<p>Photosynthesis is how plants make their own food...</p>"
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.explanation` | `string` | Raw explanation text from AI |
| `data.formatted` | `string` | Sanitized HTML-rendered explanation |

#### Error Codes

| Code | HTTP Status | Condition |
|------|-------------|-----------|
| `VALIDATION_ERROR` | `400` | Topic is missing, too short (< 2 chars), or too long (> 200 chars) |
| `BAD_REQUEST` | `400` | Request body is not valid JSON |
| `RATE_LIMITED` | `429` | Rate limit exceeded |
| `UPSTREAM_ERROR` | `502` | AI provider returned an error |
| `UPSTREAM_TIMEOUT` | `504` | AI provider request timed out |

#### Example

```bash
curl -X POST http://localhost:5000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"topic": "quantum mechanics", "level": "beginner"}'
```

---

### 7.3 POST /api/quiz — Generate Quiz

Generates multiple-choice quiz questions on a given topic.

#### Request

```
POST /api/quiz
Content-Type: application/json
```

#### Request Body Schema

```json
{
    "type": "object",
    "required": ["topic"],
    "properties": {
        "topic": {
            "type": "string",
            "minLength": 2,
            "maxLength": 200,
            "description": "The quiz topic"
        },
        "num_questions": {
            "type": "integer",
            "minimum": 1,
            "maximum": 10,
            "default": 5,
            "description": "Number of questions to generate"
        },
        "difficulty": {
            "type": "string",
            "enum": ["easy", "medium", "hard"],
            "default": "medium",
            "description": "Quiz difficulty level"
        }
    }
}
```

#### Request Example

```json
{
    "topic": "world war II",
    "num_questions": 3,
    "difficulty": "hard"
}
```

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "quiz": {
            "topic": "world war II",
            "questions": [
                {
                    "question": "What event triggered the start of WWII in Europe?",
                    "options": [
                        "Invasion of Poland",
                        "Attack on Pearl Harbor",
                        "Battle of Britain",
                        "Fall of France"
                    ],
                    "correct_answer": "A",
                    "explanation": "Germany's invasion of Poland on September 1, 1939 prompted Britain and France to declare war."
                }
            ]
        }
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.quiz.topic` | `string` | The quiz topic |
| `data.quiz.questions[]` | `array` | List of question objects |
| `questions[].question` | `string` | The question text |
| `questions[].options` | `array[string]` | 4 answer choices (A–D) |
| `questions[].correct_answer` | `string` | Letter of the correct option (`"A"`–`"D"`) |
| `questions[].explanation` | `string` | Brief explanation of the correct answer |

#### Error Codes

| Code | HTTP Status | Condition |
|------|-------------|-----------|
| `VALIDATION_ERROR` | `400` | Topic is missing, too short, or too long |
| `BAD_REQUEST` | `400` | Request body is not valid JSON |
| `RATE_LIMITED` | `429` | Rate limit exceeded |
| `UPSTREAM_ERROR` | `502` | AI provider error |
| `UPSTREAM_TIMEOUT` | `504` | AI provider timeout |

#### Notes

- If the AI response cannot be parsed as JSON, a fallback quiz with a single default question is returned (still with status `200`).
- `num_questions` is clamped between 1 and 10.

#### Example

```bash
curl -X POST http://localhost:5000/api/quiz \
  -H "Content-Type: application/json" \
  -d '{"topic": "python programming", "num_questions": 5, "difficulty": "easy"}'
```

---

### 7.4 POST /api/summarize — Summarize Notes

Condenses a block of study notes into key concepts, important terms, and study tips.

#### Request

```
POST /api/summarize
Content-Type: application/json
```

#### Request Body Schema

```json
{
    "type": "object",
    "required": ["notes"],
    "properties": {
        "notes": {
            "type": "string",
            "minLength": 10,
            "maxLength": 1500,
            "description": "The study notes to summarize"
        }
    }
}
```

#### Request Example

```json
{
    "notes": "Photosynthesis is the process by which plants convert sunlight into chemical energy. Chlorophyll in the chloroplasts absorbs light energy and uses it to convert carbon dioxide and water into glucose and oxygen. This process occurs in two stages: the light-dependent reactions and the Calvin cycle."
}
```

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "summary": "Key concepts: photosynthesis, chlorophyll, light-dependent reactions, Calvin cycle...",
        "formatted": "<p>Key concepts: photosynthesis, chlorophyll...</p>"
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.summary` | `string` | Raw summary text from AI |
| `data.formatted` | `string` | Sanitized HTML-rendered summary |

#### Error Codes

| Code | HTTP Status | Condition |
|------|-------------|-----------|
| `VALIDATION_ERROR` | `400` | Notes missing or < 10 characters |
| `BAD_REQUEST` | `400` | Request body is not valid JSON |
| `RATE_LIMITED` | `429` | Rate limit exceeded |
| `UPSTREAM_ERROR` | `502` | AI provider error |
| `UPSTREAM_TIMEOUT` | `504` | AI provider timeout |

#### Notes

- Notes exceeding 1500 characters are automatically truncated to 1500 characters with a `[truncated]` suffix before being sent to the AI.

#### Example

```bash
curl -X POST http://localhost:5000/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"notes": "The water cycle involves evaporation, condensation, and precipitation."}'
```

---

### 7.5 POST /api/chat — Interactive Chat

Continues or starts an interactive conversation with the AI study assistant. Conversational history is maintained per `user_id`.

#### Request

```
POST /api/chat
Content-Type: application/json
```

#### Request Body Schema

```json
{
    "type": "object",
    "required": ["message"],
    "properties": {
        "message": {
            "type": "string",
            "minLength": 1,
            "maxLength": 1000,
            "description": "The user's chat message"
        },
        "user_id": {
            "type": "string",
            "description": "Unique identifier for the user. Defaults to the requester's IP address if omitted.",
            "default": "request.remote_addr"
        }
    }
}
```

#### Request Example

```json
{
    "message": "Can you explain the mitochondria to me?",
    "user_id": "user_abc123"
}
```

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "response": "The mitochondria is often called the powerhouse of the cell...",
        "formatted": "<p>The mitochondria is often called the powerhouse of the cell...</p>"
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.response` | `string` | Raw AI response text |
| `data.formatted` | `string` | Sanitized HTML-rendered response |

#### Error Codes

| Code | HTTP Status | Condition |
|------|-------------|-----------|
| `VALIDATION_ERROR` | `400` | Message is empty or too long (> 1000 chars) |
| `BAD_REQUEST` | `400` | Request body is not valid JSON |
| `RATE_LIMITED` | `429` | Rate limit exceeded |
| `UPSTREAM_ERROR` | `502` | AI provider error |
| `UPSTREAM_TIMEOUT` | `504` | AI provider timeout |

#### Notes

- The last **4 messages** (2 user + 2 assistant) from the conversation history are included as context.
- History is capped at **10 messages** total per user.
- All history is **in-memory** and lost on server restart.

#### Example

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the difference between DNA and RNA?", "user_id": "student_42"}'
```

---

### 7.6 POST /api/generate_image — Generate Image

Generates an educational illustration from a text description using the AI image provider.

#### Request

```
POST /api/generate_image
Content-Type: application/json
```

#### Request Body Schema

```json
{
    "type": "object",
    "required": ["prompt"],
    "properties": {
        "prompt": {
            "type": "string",
            "minLength": 2,
            "maxLength": 200,
            "description": "Description of the educational image to generate"
        }
    }
}
```

#### Request Example

```json
{
    "prompt": "Diagram of a plant cell showing chloroplasts and mitochondria"
}
```

#### Response `200 OK`

```json
{
    "success": true,
    "data": {
        "image_url": "https://api.puter.com/v2/ai/images/abc123.png"
    }
}
```

#### Response Schema

| Field | Type | Description |
|-------|------|-------------|
| `data.image_url` | `string` | URL of the generated image (ephemeral — may expire) |

#### Error Codes

| Code | HTTP Status | Condition |
|------|-------------|-----------|
| `VALIDATION_ERROR` | `400` | Prompt missing, too short (< 2 chars), or too long (> 200 chars) |
| `BAD_REQUEST` | `400` | Request body is not valid JSON |
| `RATE_LIMITED` | `429` | Rate limit exceeded |
| `UPSTREAM_ERROR` | `502` | Image generation failed or provider error |
| `UPSTREAM_TIMEOUT` | `504` | Provider request timed out |

#### Notes

- The prompt is automatically prefixed with `"Educational illustration: "` and suffixed with `"Study guide style, clean, professional"`.
- Generated image URLs are **ephemeral** and hosted by the provider. For production, images should be downloaded and stored.

#### Example

```bash
curl -X POST http://localhost:5000/api/generate_image \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Solar system diagram for kids"}'
```

---

## 8. Pagination Pattern

> **Status:** Planned — not yet implemented.

For future list endpoints (e.g., `GET /api/v1/chat_history`, `GET /api/v1/images`), pagination follows cursor-based pagination.

### Request Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `cursor` | `string` | `null` | Opaque cursor from previous response (first page = omit) |
| `limit` | `integer` | `20` | Number of items per page (max 100) |

### Response Format

```json
{
    "success": true,
    "data": {
        "items": [ ... ],
        "pagination": {
            "next_cursor": "eyJpZCI6MTIzNH0=",
            "has_more": true,
            "limit": 20
        }
    }
}
```

### Fields

| Field | Type | Description |
|-------|------|-------------|
| `data.items` | `array` | Array of requested resources |
| `data.pagination.next_cursor` | `string\|null` | Cursor for the next page, or `null` if no more results |
| `data.pagination.has_more` | `boolean` | Whether additional pages exist |
| `data.pagination.limit` | `integer` | Items per page (echoes request) |

### Example

```bash
curl "http://localhost:5000/api/v1/chat_history?cursor=eyJpZCI6MTIzNH0=&limit=20"
```

---

## 9. Webhook Pattern

> **Status:** Planned — not yet implemented.

For future async operations (e.g., long-running summarization, batch quiz generation), the API will support delivering results to a webhook URL.

### Registering a Webhook

When making a request to an async endpoint, include:

```json
{
    "webhook_url": "https://example.com/webhooks/studyai",
    "webhook_events": ["job.completed", "job.failed"]
}
```

### Webhook Delivery

A `POST` request is sent to the registered URL with the following payload:

#### Success

```json
{
    "event": "job.completed",
    "job_id": "job_abc123",
    "api_version": "v1",
    "data": { ... },
    "timestamp": "2026-06-27T12:00:00Z"
}
```

#### Failure

```json
{
    "event": "job.failed",
    "job_id": "job_abc123",
    "api_version": "v1",
    "error": "Summarization failed: upstream timeout",
    "code": "UPSTREAM_TIMEOUT",
    "timestamp": "2026-06-27T12:00:00Z"
}
```

### Retry Policy

| Attempt | Delay |
|---------|-------|
| 1 | 5 seconds |
| 2 | 30 seconds |
| 3 | 5 minutes |
| Max | 3 attempts |

If all attempts fail, the webhook is marked as `failed` and can be manually replayed via the admin API.

---

## 10. Appendix: HTTP Status Code Usage

| Code | Name | Usage |
|------|------|-------|
| `200` | OK | Successful synchronous response |
| `202` | Accepted | Request accepted for async processing (future) |
| `400` | Bad Request | Invalid JSON body or validation failure |
| `401` | Unauthorized | Missing or invalid API key (future) |
| `403` | Forbidden | API key lacks required scope (future) |
| `404` | Not Found | Endpoint or resource not found |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Unexpected server failure |
| `502` | Bad Gateway | Upstream AI provider returned an error |
| `504` | Gateway Timeout | Upstream AI provider timed out |

---

> **Document Maintainer:** Ravi
> **Next Review:** After implementing API key authentication and database persistence.
