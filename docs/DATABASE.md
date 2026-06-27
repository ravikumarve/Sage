# StudyAI Database Schema Design

> **Status:** Draft — Planned
> **Engine:** SQLite (development) → PostgreSQL (production)
> **ORM:** None (raw SQL via `sqlite3` / `psycopg2` or optional SQLAlchemy)
> **Last Updated:** 2026-06-27

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Entity Relationship Overview](#2-entity-relationship-overview)
3. [Schema Definitions](#3-schema-definitions)
    - 3.1 [Users](#31-users)
    - 3.2 [Chat History](#32-chat_history)
    - 3.3 [Quiz Results](#33-quiz_results)
    - 3.4 [Saved Explanations](#34-saved_explanations)
    - 3.5 [Generated Images](#35-generated_images)
    - 3.6 [Rate Limits](#36-rate_limits)
    - 3.7 [API Keys](#37-api_keys)
    - 3.8 [Study Sessions](#38-study_sessions)
4. [Indexes](#4-indexes)
5. [Migrations](#5-migrations)
6. [Connection Pooling Strategy](#6-connection-pooling-strategy)
7. [Common Query Patterns](#7-common-query-patterns)
8. [N+1 Prevention](#8-n1-prevention)
9. [Migration Path: SQLite → PostgreSQL](#9-migration-path-sqlite--postgresql)

---

## 1. Design Principles

- **JSON for flexible metadata** — preferences, quiz answers, and config are stored as JSON columns rather than separate tables unless query requirements demand normalization.
- **Created-at on every row** — all tables include a `created_at` TIMESTAMP for auditing and ordering.
- **Soft deletes avoided** — hard deletes are acceptable for this domain; if retention is needed, archive via a separate job.
- **User_id as foreign key** — all resource tables reference `users(id)` for cascading deletes and data integrity.
- **Timestamps in UTC** — all `created_at` / `updated_at` values are stored as UTC.

---

## 2. Entity Relationship Overview

```
users
  ├── chat_history        (1:N)
  ├── quiz_results        (1:N)
  ├── saved_explanations  (1:N)
  ├── generated_images    (1:N)
  ├── api_keys            (1:N)
  └── study_sessions      (1:N)

rate_limits               (standalone — IP-based)
```

---

## 3. Schema Definitions

### 3.1 Users

Stores registered user profiles and preferences.

```sql
CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    email           TEXT UNIQUE NOT NULL,
    display_name    TEXT NOT NULL DEFAULT '',
    preferences     TEXT NOT NULL DEFAULT '{}',                -- JSON: {"theme":"dark","default_level":"beginner"}
    is_active       INTEGER NOT NULL DEFAULT 1,                -- boolean 0/1
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TRIGGER IF NOT EXISTS trg_users_updated_at
    AFTER UPDATE ON users
    FOR EACH ROW
BEGIN
    UPDATE users SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = OLD.id;
END;
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique user identifier |
| `email` | `TEXT` | UNIQUE, NOT NULL | User's email address |
| `display_name` | `TEXT` | NOT NULL, DEFAULT '' | User's display name |
| `preferences` | `TEXT` | NOT NULL, DEFAULT '{}' | JSON blob for UI/UX preferences |
| `is_active` | `INTEGER` | NOT NULL, DEFAULT 1 | Soft toggle for account status |
| `created_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |
| `updated_at` | `TEXT` | NOT NULL | Auto-updated on row modification |

---

### 3.2 Chat History

Stores individual messages from interactive chat sessions.

```sql
CREATE TABLE IF NOT EXISTS chat_history (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content         TEXT NOT NULL,
    tokens_used     INTEGER NOT NULL DEFAULT 0,
    session_id      TEXT,                                      -- groups messages into conversations
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique message identifier |
| `user_id` | `TEXT` | FK → users(id) | Owner of the message |
| `role` | `TEXT` | CHECK('user','assistant','system') | Who sent the message |
| `content` | `TEXT` | NOT NULL | Message body |
| `tokens_used` | `INTEGER` | NOT NULL, DEFAULT 0 | Token count for cost tracking |
| `session_id` | `TEXT` | NULLABLE | Logical conversation group |
| `created_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |

---

### 3.3 Quiz Results

Records completed quiz attempts and their outcomes.

```sql
CREATE TABLE IF NOT EXISTS quiz_results (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic           TEXT NOT NULL,
    difficulty      TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    score           INTEGER NOT NULL DEFAULT 0,
    total           INTEGER NOT NULL DEFAULT 0,
    answers         TEXT NOT NULL DEFAULT '[]',                -- JSON: [{"question":"...","selected":"A","correct":"A"}]
    completed_at    TEXT,                                      -- NULL if abandoned
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique result identifier |
| `user_id` | `TEXT` | FK → users(id) | Who took the quiz |
| `topic` | `TEXT` | NOT NULL | Quiz topic |
| `difficulty` | `TEXT` | CHECK | Difficulty setting used |
| `score` | `INTEGER` | NOT NULL, DEFAULT 0 | Correct answers count |
| `total` | `INTEGER` | NOT NULL, DEFAULT 0 | Total questions count |
| `answers` | `TEXT` | NOT NULL, DEFAULT '[]' | JSON array of answers |
| `completed_at` | `TEXT` | NULLABLE | When the quiz was finished |
| `created_at` | `TEXT` | NOT NULL | When the quiz was started |

---

### 3.4 Saved Explanations

Persists AI-generated explanations for later reference.

```sql
CREATE TABLE IF NOT EXISTS saved_explanations (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic           TEXT NOT NULL,
    level           TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    content         TEXT NOT NULL,                              -- raw markdown
    content_html    TEXT NOT NULL DEFAULT '',                   -- pre-rendered HTML
    is_favorite     INTEGER NOT NULL DEFAULT 0,                 -- boolean 0/1
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique explanation identifier |
| `user_id` | `TEXT` | FK → users(id) | Owner |
| `topic` | `TEXT` | NOT NULL | Explained concept |
| `level` | `TEXT` | CHECK | Difficulty level used |
| `content` | `TEXT` | NOT NULL | Raw explanation text |
| `content_html` | `TEXT` | DEFAULT '' | Pre-rendered HTML (caching) |
| `is_favorite` | `INTEGER` | DEFAULT 0 | Bookmark toggle |
| `created_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |

---

### 3.5 Generated Images

Records metadata about AI-generated images.

```sql
CREATE TABLE IF NOT EXISTS generated_images (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt          TEXT NOT NULL,
    enhanced_prompt TEXT NOT NULL DEFAULT '',
    image_url       TEXT NOT NULL,
    local_path      TEXT,                                      -- path to local copy if downloaded
    width           INTEGER NOT NULL DEFAULT 512,
    height          INTEGER NOT NULL DEFAULT 512,
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique image identifier |
| `user_id` | `TEXT` | FK → users(id) | Who generated the image |
| `prompt` | `TEXT` | NOT NULL | Original user prompt |
| `enhanced_prompt` | `TEXT` | DEFAULT '' | Prompt after auto-enhancement |
| `image_url` | `TEXT` | NOT NULL | Provider URL (ephemeral) |
| `local_path` | `TEXT` | NULLABLE | Local file path if mirrored |
| `width` / `height` | `INTEGER` | DEFAULT 512 | Image dimensions |
| `created_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |

---

### 3.6 Rate Limits

Persistent rate limiting log. Replaces the current in-memory `defaultdict(list)`.

```sql
CREATE TABLE IF NOT EXISTS rate_limits (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    ip_address      TEXT NOT NULL,
    user_id         TEXT REFERENCES users(id) ON DELETE SET NULL,
    endpoint        TEXT NOT NULL,
    requested_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique log entry |
| `ip_address` | `TEXT` | NOT NULL | Requester IP |
| `user_id` | `TEXT` | FK → users(id), NULLABLE | Authenticated user (if available) |
| `endpoint` | `TEXT` | NOT NULL | Requested endpoint path |
| `requested_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |

#### Cleanup

```sql
-- Periodic cleanup of old rate limit entries (run via cron / scheduler)
DELETE FROM rate_limits WHERE requested_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 day');
```

---

### 3.7 API Keys

Manages API keys for programmatic access (future).

```sql
CREATE TABLE IF NOT EXISTS api_keys (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_prefix      TEXT NOT NULL,                              -- first 8 chars of the key (for identification)
    key_hash        TEXT NOT NULL UNIQUE,                      -- bcrypt / SHA-256 hash of the full key
    name            TEXT NOT NULL DEFAULT 'Default',            -- human label
    scope           TEXT NOT NULL DEFAULT 'full',               -- e.g. 'full', 'read_only', 'image_only'
    is_active       INTEGER NOT NULL DEFAULT 1,                 -- boolean 0/1
    last_used_at    TEXT,
    expires_at      TEXT,
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique key identifier |
| `user_id` | `TEXT` | FK → users(id) | Key owner |
| `key_prefix` | `TEXT` | NOT NULL | Visible prefix for UI display |
| `key_hash` | `TEXT` | UNIQUE, NOT NULL | One-way hash of the secret key |
| `name` | `TEXT` | DEFAULT 'Default' | User-friendly label |
| `scope` | `TEXT` | DEFAULT 'full' | Permission scope |
| `is_active` | `INTEGER` | DEFAULT 1 | Enable/disable without deleting |
| `last_used_at` | `TEXT` | NULLABLE | Last usage timestamp |
| `expires_at` | `TEXT` | NULLABLE | Key expiration (NULL = never) |
| `created_at` | `TEXT` | NOT NULL | ISO 8601 UTC timestamp |

---

### 3.8 Study Sessions

Tracks focused study sessions for analytics and progress tracking.

```sql
CREATE TABLE IF NOT EXISTS study_sessions (
    id              TEXT PRIMARY KEY,                          -- UUID v4
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic           TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 0,
    items_reviewed  INTEGER NOT NULL DEFAULT 0,
    notes           TEXT DEFAULT '',                            -- optional user notes about the session
    completed       INTEGER NOT NULL DEFAULT 0,                 -- boolean 0/1
    started_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    ended_at        TEXT
);
```

#### Columns

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `TEXT` | PK, UUID v4 | Unique session identifier |
| `user_id` | `TEXT` | FK → users(id) | Who studied |
| `topic` | `TEXT` | NOT NULL | Subject studied |
| `duration_minutes` | `INTEGER` | DEFAULT 0 | Session length |
| `items_reviewed` | `INTEGER` | DEFAULT 0 | Concepts/questions reviewed |
| `notes` | `TEXT` | DEFAULT '' | User's session notes |
| `completed` | `INTEGER` | DEFAULT 0 | Whether session was finished |
| `started_at` | `TEXT` | NOT NULL | Session start time |
| `ended_at` | `TEXT` | NULLABLE | Session end time |

---

## 4. Indexes

```sql
-- Users
CREATE INDEX idx_users_email ON users(email);

-- Chat History
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_session_id ON chat_history(session_id);
CREATE INDEX idx_chat_history_created_at ON chat_history(created_at);
CREATE INDEX idx_chat_history_user_created ON chat_history(user_id, created_at DESC);

-- Quiz Results
CREATE INDEX idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX idx_quiz_results_topic ON quiz_results(topic);
CREATE INDEX idx_quiz_results_user_topic ON quiz_results(user_id, topic);

-- Saved Explanations
CREATE INDEX idx_saved_explanations_user_id ON saved_explanations(user_id);
CREATE INDEX idx_saved_explanations_topic ON saved_explanations(topic);
CREATE INDEX idx_saved_explanations_favorites ON saved_explanations(user_id, is_favorite) WHERE is_favorite = 1;

-- Generated Images
CREATE INDEX idx_generated_images_user_id ON generated_images(user_id);
CREATE INDEX idx_generated_images_created_at ON generated_images(created_at DESC);

-- Rate Limits
CREATE INDEX idx_rate_limits_ip_time ON rate_limits(ip_address, requested_at DESC);
CREATE INDEX idx_rate_limits_cleanup ON rate_limits(requested_at);  -- for the cleanup query

-- API Keys
CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);

-- Study Sessions
CREATE INDEX idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX idx_study_sessions_user_started ON study_sessions(user_id, started_at DESC);
```

### Index Justification

| Index | Reason |
|-------|--------|
| `idx_chat_history_user_created` | Covers the common "load recent messages for user" query without a separate sort |
| `idx_saved_explanations_favorites` | Partial index — only includes favorites, reducing index size |
| `idx_rate_limits_ip_time` | Supports the sliding-window rate limit query efficiently |
| `idx_rate_limits_cleanup` | Used by the periodic cleanup job to find old entries |
| `idx_study_sessions_user_started` | Covers "recent sessions for user" dashboard query |

---

## 5. Migrations

Migrations use **timestamped, reversible SQL scripts**. Each migration has an `up` (apply) and `down` (revert).

### Naming Convention

```
V001__create_users.sql
V002__create_chat_history.sql
V003__create_quiz_results.sql
V004__create_saved_explanations.sql
V005__create_generated_images.sql
V006__create_rate_limits.sql
V007__create_api_keys.sql
V008__create_study_sessions.sql
V009__create_indexes.sql
```

### Migration Runner (Python)

```python
"""
Migration runner for StudyAI.
Usage: python migrate.py up   # apply all pending
       python migrate.py down  # rollback last batch
       python migrate.py status
"""

import os
import sqlite3
import glob
import re


MIGRATIONS_DIR = os.path.join(os.path.dirname(__file__), 'migrations')
DB_PATH = os.environ.get('DATABASE_URL', 'study.db')


def get_connection():
    if DB_PATH.startswith('postgresql://'):
        # Use psycopg2 for PostgreSQL
        import psycopg2
        return psycopg2.connect(DB_PATH)
    return sqlite3.connect(DB_PATH)


def get_applied(conn):
    conn.execute('''
        CREATE TABLE IF NOT EXISTS _migrations (
            version TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        )
    ''')
    conn.commit()
    rows = conn.execute('SELECT version FROM _migrations ORDER BY version').fetchall()
    return {row[0] for row in rows}


def run_migration(conn, path, direction):
    with open(path) as f:
        content = f.read()

    if direction == 'up':
        # Extract the block between -- up and -- down
        match = re.search(r'--\s*up\s*\n(.*?)(?=\n--\s*down|\Z)', content, re.DOTALL)
    else:
        match = re.search(r'--\s*down\s*\n(.*?)(?=\Z)', content, re.DOTALL)

    if not match:
        return

    sql = match.group(1).strip()
    if sql:
        conn.executescript(sql)
        conn.commit()
```

### Example Migration: V001__create_users.sql

```sql
-- up
CREATE TABLE IF NOT EXISTS users (
    id              TEXT PRIMARY KEY,
    email           TEXT UNIQUE NOT NULL,
    display_name    TEXT NOT NULL DEFAULT '',
    preferences     TEXT NOT NULL DEFAULT '{}',
    is_active       INTEGER NOT NULL DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TRIGGER IF NOT EXISTS trg_users_updated_at
    AFTER UPDATE ON users
    FOR EACH ROW
BEGIN
    UPDATE users SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = OLD.id;
END;

-- down
DROP TRIGGER IF EXISTS trg_users_updated_at;
DROP TABLE IF EXISTS users;
```

---

## 6. Connection Pooling Strategy

### SQLite (Development)

SQLite does not support concurrent writes well. Use a single connection with WAL mode.

```python
import sqlite3

conn = sqlite3.connect('study.db')
conn.execute('PRAGMA journal_mode=WAL')
conn.execute('PRAGMA foreign_keys=ON')
conn.execute('PRAGMA busy_timeout=5000')
conn.row_factory = sqlite3.Row

# Use a thread-local connection or a simple connection-per-request pattern
```

### PostgreSQL (Production)

Use `psycopg2.pool.ThreadedConnectionPool` or `psycopg2_pool`:

```python
from psycopg2.pool import ThreadedConnectionPool
import os

DATABASE_URL = os.environ['DATABASE_URL']
POOL = ThreadedConnectionPool(
    minconn=2,
    maxconn=10,
    dsn=DATABASE_URL
)


def get_connection():
    return POOL.getconn()


def return_connection(conn):
    POOL.putconn(conn)
```

Alternatively, use **SQLAlchemy** with connection pooling built-in:

```python
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True
)
```

### Pool Configuration Guidelines

| Setting | SQLite | PostgreSQL |
|---------|--------|------------|
| Pool size | 1 | 5–10 |
| Max overflow | N/A | 10–20 |
| Timeout | 5000ms | 30s |
| WAL mode | Yes | N/A (built-in) |
| Foreign keys | `PRAGMA foreign_keys=ON` | Always on |

---

## 7. Common Query Patterns

### 7.1 Get Recent Chat History

```sql
SELECT role, content, tokens_used, created_at
FROM chat_history
WHERE user_id = ?
  AND session_id = ?
ORDER BY created_at DESC
LIMIT ?;
```

### 7.2 Check Rate Limit (Sliding Window)

```sql
SELECT COUNT(*) AS request_count
FROM rate_limits
WHERE ip_address = ?
  AND requested_at > datetime('now', '-60 seconds');
```

If `request_count >= 30` → reject with 429.

### 7.3 Insert Rate Limit Entry

```sql
INSERT INTO rate_limits (id, ip_address, endpoint, requested_at)
VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
```

### 7.4 Save Quiz Result

```sql
INSERT INTO quiz_results (id, user_id, topic, difficulty, score, total, answers, completed_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);
```

### 7.5 Get User Dashboard Stats

```sql
SELECT
    (SELECT COUNT(*) FROM study_sessions WHERE user_id = ? AND completed = 1) AS total_sessions,
    (SELECT COALESCE(SUM(duration_minutes), 0) FROM study_sessions WHERE user_id = ? AND completed = 1) AS total_minutes,
    (SELECT COUNT(*) FROM saved_explanations WHERE user_id = ?) AS total_explanations,
    (SELECT ROUND(AVG(CAST(score AS FLOAT) / total * 100), 1) FROM quiz_results WHERE user_id = ? AND total > 0) AS avg_quiz_score;
```

### 7.6 Fetch Study Sessions by Topic

```sql
SELECT id, topic, duration_minutes, items_reviewed, started_at
FROM study_sessions
WHERE user_id = ?
  AND topic LIKE '%' || ? || '%'
  AND started_at >= ?
  AND started_at <= ?
ORDER BY started_at DESC;
```

### 7.7 Mark Expired API Keys

```sql
UPDATE api_keys
SET is_active = 0
WHERE expires_at IS NOT NULL
  AND expires_at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  AND is_active = 1;
```

---

## 8. N+1 Prevention

### Anti-Pattern: N+1 with Chat History

```python
# BAD: N+1 queries
sessions = db.execute("SELECT DISTINCT session_id FROM chat_history WHERE user_id = ?", [user_id]).fetchall()
for s in sessions:
    messages = db.execute("SELECT * FROM chat_history WHERE session_id = ?", [s['session_id']]).fetchall()
    # ... process messages
```

```python
# GOOD: Single query with ordering
messages = db.execute("""
    SELECT * FROM chat_history
    WHERE user_id = ?
    ORDER BY session_id, created_at
""", [user_id]).fetchall()

# Group in application code
from itertools import groupby
groups = groupby(messages, key=lambda m: m['session_id'])
for session_id, msgs in groups:
    # process list(msgs)
```

### Anti-Pattern: N+1 with Quiz Answers

```python
# BAD: Parse answers JSON once per row
results = db.execute("SELECT id, answers FROM quiz_results WHERE user_id = ?", [user_id]).fetchall()
for r in results:
    answers = json.loads(r['answers'])
    for a in answers:
        print(a['question'], a['selected'])
```

```python
# GOOD: Bulk load and parse
results = db.execute("SELECT id, answers FROM quiz_results WHERE user_id = ?", [user_id]).fetchall()
all_answers = {r['id']: json.loads(r['answers']) for r in results}
```

### Eager Loading Pattern (for future ORM usage)

When using SQLAlchemy, use `joinedload` or `selectinload`:

```python
# Eagerly load chat_history for a user
user = session.query(User).options(
    selectinload(User.chat_history)
).filter(User.id == user_id).one()
```

### Batch Loading Pattern

```python
def load_explanations_with_favorites(user_ids: list[str]) -> dict:
    """Batch-load explanations for multiple users, keyed by user_id."""
    placeholders = ','.join(['?' for _ in user_ids])
    rows = db.execute(f"""
        SELECT user_id, id, topic, level, is_favorite
        FROM saved_explanations
        WHERE user_id IN ({placeholders})
        ORDER BY user_id, created_at DESC
    """, user_ids).fetchall()

    result = {uid: [] for uid in user_ids}
    for row in rows:
        result[row['user_id']].append(dict(row))
    return result
```

### Summary of N+1 Prevention Rules

| Scenario | Fix |
|----------|-----|
| Loading children for each parent | Use `WHERE IN (...)` with batch loading |
| Grouped data (sessions → messages) | Order by group key, group in app code |
| JSON metadata access per row | Parse JSON in bulk after the query |
| ORM relationship iteration | Use `joinedload` / `selectinload` |

---

## 9. Migration Path: SQLite → PostgreSQL

### Step 1: Schema Translation

SQLite `TEXT` for timestamps → PostgreSQL `TIMESTAMPTZ`.

SQLite `INTEGER` for booleans → PostgreSQL `BOOLEAN`.

SQLite `strftime(...)` defaults → PostgreSQL `NOW()` or `CURRENT_TIMESTAMP`.

SQLite triggers for `updated_at` → PostgreSQL function-based triggers.

### Step 2: PostgreSQL-Compatible Schema

```sql
-- PostgreSQL version of users table
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    display_name    VARCHAR(255) NOT NULL DEFAULT '',
    preferences     JSONB NOT NULL DEFAULT '{}',
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
```

### Step 3: Key Differences

| Feature | SQLite | PostgreSQL |
|---------|--------|------------|
| UUID | TEXT + Python uuid4 | `UUID` native type + `gen_random_uuid()` |
| JSON | TEXT with `json` extension | `JSONB` with indexing |
| Auto-increment | `INTEGER PRIMARY KEY` | `SERIAL` or `IDENTITY` |
| Boolean | `INTEGER 0/1` | `BOOLEAN TRUE/FALSE` |
| Timestamps | TEXT with `strftime` | `TIMESTAMPTZ` with `NOW()` |
| Partial indexes | `WHERE is_active = 1` | Same syntax (supported) |
| Connection | File-based | TCP with pool |

### Step 4: Data Export

```bash
# SQLite → dump
sqlite3 study.db .dump > study_dump.sql

# Transform SQLite dialect to PostgreSQL
# Then import via psql
psql $DATABASE_URL < study_pg.sql
```

---

> **Document Maintainer:** Ravi
> **Next Review:** Before implementing persistence sprint.
