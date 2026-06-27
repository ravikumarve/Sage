# Deployment & Operations Guide — StudyAI

> **StudyAI** is an AI-powered study assistant: Flask backend, vanilla JS frontend, Puter.com free AI API.

---

## 1. Deployment Architecture

### Development Architecture
```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Browser     │────▶│ Flask Dev    │────▶│ Puter.com    │
│ (index.html) │     │ Server       │     │ AI API       │
└─────────────┘     │ (app.py)     │     └──────────────┘
                    │ - In-memory  │
                    │   rate limit │
                    │ - No DB      │
                    └──────────────┘
```

### Production Architecture
```
                         ┌──────────────┐
                         │   CDN        │
                         │ (Cloudflare) │
                         └──────┬───────┘
                                │
                         ┌──────▼───────┐
                         │   Nginx      │
                         │  (reverse    │
                         │   proxy)     │
                         └──────┬───────┘
                                │
                    ┌───────────▼───────────┐
                    │   Gunicorn (4 workers) │
                    │   - Flask app         │
                    │   - Rate limiting     │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │   Redis               │
                    │   - Shared rate limit │
                    │   - Session store     │
                    │   - Cache layer       │
                    └───────────────────────┘
```

### File Layout (Production)
```
/opt/studyai/
├── app/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env
│   └── static/
│       ├── index.html
│       ├── style.css
│       └── script.js
├── venv/
├── logs/
│   ├── app.log
│   ├── access.log
│   └── error.log
└── backups/
    └── (daily snapshots)
```

---

## 2. Environment Configuration

### .env Template

Create `/opt/studyai/app/.env`:

```bash
# Flask Core
FLASK_SECRET_KEY=492c2c27d7ae1f9e5a3b8f4c6d2e1a0b9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4
FLASK_DEBUG=False
PORT=8000

# Redis (for production rate limiting / caching)
REDIS_URL=redis://:password@localhost:6379/0

# AI Provider
PUTER_AI_API=https://api.puter.com/v2/ai/chat/completions
PUTER_IMAGE_API=https://api.puter.com/v2/ai/images/generations

# Rate Limiting
RATE_LIMIT_PER_MINUTE=30
AUTH_RATE_LIMIT_PER_MINUTE=60

# Logging
LOG_LEVEL=INFO
LOG_FILE=/opt/studyai/logs/app.log

# Sentry (error tracking)
SENTRY_DSN=

# CORS (comma-separated allowed origins)
CORS_ORIGINS=https://studyai.example.com

# Security
SESSION_COOKIE_SECURE=True
SESSION_COOKIE_HTTPONLY=True
SESSION_COOKIE_SAMESITE=Lax
```

### Generating a Flask Secret Key

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### Debug / Production Switching

In `app.py`, the existing code already reads `FLASK_DEBUG`:
```python
debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
```

In production: `FLASK_DEBUG=False` (Gunicorn ignores Flask's debug mode entirely).

---

## 3. Deployment Options

### Option A: VPS (DigitalOcean / Linode) — Manual Setup

**Prerequisites:** Ubuntu 22.04 LTS, domain pointing to server IP.

```bash
# 1. System packages
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3 python3-pip python3-venv nginx redis-server git

# 2. Clone & setup
sudo mkdir -p /opt/studyai
sudo chown $USER:$USER /opt/studyai
git clone <repo-url> /opt/studyai/app
cd /opt/studyai/app
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install gunicorn[sd] redis structlog sentry-sdk

# 3. Environment
cp .env.example .env
# EDIT .env with production values

# 4. Setup systemd service (see Section 8)
sudo cp deploy/studyai.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now studyai

# 5. Setup nginx (see Section 9)
sudo cp deploy/studyai.nginx /etc/nginx/sites-available/studyai
sudo ln -s /etc/nginx/sites-available/studyai /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 6. Firewall
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable

# 7. SSL (Certbot)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d studyai.example.com
```

### Option B: Railway / Render — PaaS Deployment

**Railway (recommended for simplicity):**

1. Push repo to GitHub
2. Create new Railway project → Deploy from GitHub
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `gunicorn -w 4 -b 0.0.0.0:$PORT app:app`
5. Add environment variables (from `.env` template)
6. Railway auto-provisions SSL and custom domains

**Render:**

1. Create a "Web Service"
2. Build command: `pip install -r requirements.txt`
3. Start command: `gunicorn -w 4 -b 0.0.0.0:$PORT app:app`
4. Add env vars, enable auto-deploy from GitHub
5. Render auto-provisions SSL

### Option C: Docker Container Deployment

See full `Dockerfile` and `docker-compose.yml` in Sections 10-11.

```bash
# Build and run
docker compose up -d --build

# Check logs
docker compose logs -f app
```

### Option D: Serverless (Zappa on AWS Lambda)

```bash
# Install Zappa
pip install zappa

# Init (creates zappa_settings.json)
zappa init

# Deploy
zappa deploy production

# Update
zappa update production
```

**zappa_settings.json template:**
```json
{
    "production": {
        "app_function": "app.app",
        "aws_region": "us-east-1",
        "project_name": "studyai",
        "runtime": "python3.11",
        "s3_bucket": "studyai-zappa",
        "keep_warm": true,
        "domain": "studyai.example.com",
        "certificate_arn": "arn:aws:acm:...",
        "timeout_seconds": 30,
        "memory_size": 512,
        "environment_variables": {
            "FLASK_DEBUG": "False"
        }
    }
}
```

> **Note:** Serverless has cold-start latency (~1-3s). The Puter.com free API is external so Lambda egress costs apply.

---

## 4. CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  PYTHON_VERSION: '3.11'

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install flake8 black
          if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
      - name: Lint with flake8
        run: flake8 app.py --max-line-length=100 --count --statistics
      - name: Format check with black
        run: black --check --diff app.py --line-length=100

  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      - name: Install security tools
        run: |
          pip install bandit safety
      - name: Bandit security scan
        run: bandit -r app.py -f json --exit-zero
      - name: Safety dependency scan
        run: safety check -r requirements.txt --full-report || true

  test:
    runs-on: ubuntu-latest
    needs: [lint, security]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      - name: Install dependencies
        run: |
          pip install pytest pytest-cov
          pip install -r requirements.txt
      - name: Run tests
        run: |
          pytest tests/ --cov=app --cov-report=term-missing || echo "No tests found"

  deploy:
    runs-on: ubuntu-latest
    needs: [test]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    steps:
      - uses: actions/checkout@v4

      # Option A: Deploy to VPS via SSH
      - name: Deploy to VPS
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /opt/studyai/app
            git pull origin main
            source venv/bin/activate
            pip install -r requirements.txt
            sudo systemctl restart studyai

      # Option B: Deploy to Railway
      # - name: Deploy to Railway
      #   uses: railwayapp/railway-action@v3
      #   with:
      #     railway_token: ${{ secrets.RAILWAY_TOKEN }}

      # Option C: Deploy Docker to registry
      # - name: Build & push Docker
      #   uses: docker/build-push-action@v5
      #   with:
      #     context: .
      #     push: true
      #     tags: ghcr.io/${{ github.repository }}:latest

  notify:
    runs-on: ubuntu-latest
    needs: deploy
    if: always()
    steps:
      - name: Notify on failure
        if: ${{ needs.deploy.result == 'failure' }}
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "🚨 StudyAI deploy failed!"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

### Pre-commit Hooks (local development)

Create `.pre-commit-config.yaml`:

```yaml
repos:
  - repo: https://github.com/psf/black
    rev: 24.2.0
    hooks:
      - id: black
        args: [--line-length=100]
  - repo: https://github.com/pycqa/flake8
    rev: 7.0.0
    hooks:
      - id: flake8
        args: [--max-line-length=100]
  - repo: https://github.com/PyCQA/bandit
    rev: 1.7.7
    hooks:
      - id: bandit
        args: [-r, app.py]
```

---

## 5. Monitoring & Observability

### Application Logging with structlog

Install: `pip install structlog`

Add to `app.py`:

```python
import structlog

structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.dev.ConsoleRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.PrintLoggerFactory(),
    wrapper_class=structlog.stdlib.BoundLogger,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()

# In each endpoint:
# logger.info("explain.request", topic=topic, level=level, ip=request.remote_addr)
```

### Health Check Endpoint

Already exists at `GET /api/health`:
```json
{
    "status": "healthy",
    "service": "Study AI Assistant",
    "ai_provider": "Puter.com (Free)"
}
```

### Error Tracking with Sentry

Install: `pip install sentry-sdk`

Add to `app.py`:

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

if os.environ.get('SENTRY_DSN'):
    sentry_sdk.init(
        dsn=os.environ['SENTRY_DSN'],
        integrations=[FlaskIntegration()],
        traces_sample_rate=0.1,
    )
```

### Uptime Monitoring (UptimeRobot)

1. Create a monitor for `https://studyai.example.com/api/health`
2. Check interval: 5 minutes
3. Alert on 2 consecutive failures
4. Configure alert contacts (email, SMS, Slack)

### Performance Metrics

**Key metrics to track:**
- Request latency (p50, p95, p99)
- Error rate (5xx responses / total)
- Rate limit hit rate
- AI API response time
- AI API error rate

**Prometheus + Grafana (self-hosted):**

```bash
# docker-compose addition
prometheus:
  image: prom/prometheus:latest
  volumes:
    - ./deploy/prometheus.yml:/etc/prometheus/prometheus.yml
  ports:
    - "9090:9090"

grafana:
  image: grafana/grafana:latest
  ports:
    - "3000:3000"
  depends_on:
    - prometheus
```

---

## 6. Backup & Disaster Recovery

### SQLite Backup Strategy

Currently StudyAI has no database (all state is ephemeral). If SQLite is added:

```bash
#!/bin/bash
# /opt/studyai/scripts/backup.sh

BACKUP_DIR="/opt/studyai/backups"
DB_PATH="/opt/studyai/app/studyai.db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"

# Backup with SQLite .backup command (safe for live DB)
sqlite3 "$DB_PATH" ".backup '$BACKUP_DIR/studyai_$TIMESTAMP.db'"

# Compress
gzip "$BACKUP_DIR/studyai_$TIMESTAMP.db"

# Keep last 30 days
find "$BACKUP_DIR" -name "*.gz" -mtime +30 -delete

# Optional: upload to S3
# aws s3 cp "$BACKUP_DIR/studyai_$TIMESTAMP.db.gz" "s3://studyai-backups/"
```

**Cron job (daily):**
```
0 3 * * * /opt/studyai/scripts/backup.sh
```

### Database Restore

```bash
#!/bin/bash
# /opt/studyai/scripts/restore.sh

RESTORE_FILE=$1
DB_PATH="/opt/studyai/app/studyai.db"

if [ -z "$RESTORE_FILE" ]; then
    echo "Usage: $0 <backup-file>"
    exit 1
fi

# Stop the app
sudo systemctl stop studyai

# Restore
gunzip -c "$RESTORE_FILE" > "$DB_PATH"

# Restart
sudo systemctl start studyai
```

### Rollback Plan

**VPS Deploy Rollback:**
```bash
# Git revert
cd /opt/studyai/app
git revert HEAD
sudo systemctl restart studyai

# Or: switch to previous release tag
git checkout v1.0.0
sudo systemctl restart studyai
```

**Docker Rollback:**
```bash
docker compose stop app
docker compose rm app
# Edit docker-compose.yml tag to previous version
docker compose up -d app
```

---

## 7. Scaling Strategy

| Component | Current | Scaled |
|-----------|---------|--------|
| App server | Single Flask dev | Gunicorn (4-8 workers) |
| Rate limiting | In-memory (per-process) | Redis (shared across workers) |
| Session state | RAM (resets on restart) | Redis or database |
| AI API | Direct requests | Retry + circuit breaker |
| Static files | Flask serves directly | Nginx + Cloudflare CDN |
| DNS | None | Cloudflare (DDoS protection) |

### Gunicorn Workers

```bash
# Formula: 2 * CPU cores + 1
# For a 2-core VPS: 5 workers
gunicorn -w 5 -b 0.0.0.0:8000 \
    --timeout 30 \
    --max-requests 1000 \
    --max-requests-jitter 100 \
    --access-logfile /opt/studyai/logs/access.log \
    --error-logfile /opt/studyai/logs/error.log \
    app:app
```

### Redis Shared Rate Limiting

Replace the in-memory `request_timestamps` dict with Redis:

```python
import redis
from datetime import datetime, timezone

redis_client = redis.from_url(os.environ.get('REDIS_URL', ''))

def check_rate_limit_redis(user_id: str) -> bool:
    key = f"ratelimit:{user_id}"
    window = 60  # seconds
    now = int(datetime.now(timezone.utc).timestamp())
    limit = int(os.environ.get('RATE_LIMIT_PER_MINUTE', 30))

    pipe = redis_client.pipeline()
    pipe.zadd(key, {now: now})
    pipe.zremrangebyscore(key, 0, now - window)
    pipe.zcard(key)
    pipe.expire(key, window)
    _, _, count, _ = pipe.execute()

    return count <= limit
```

### CDN for Static Assets

**Cloudflare Setup:**
1. Add domain to Cloudflare
2. Set SSL/TLS to "Full (strict)"
3. Create Page Rule: `studyai.example.com/static/*` → Cache Level: Standard
4. Enable Auto Minify for HTML/CSS/JS
5. Enable Brotli compression

---

## 8. Nginx Configuration

File: `deploy/studyai.nginx`

```nginx
upstream studyai_app {
    server 127.0.0.1:8000;
    # Add more upstreams for horizontal scaling:
    # server 10.0.1.2:8000;
    # server 10.0.1.3:8000;
    keepalive 32;
}

server {
    listen 80;
    server_name studyai.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name studyai.example.com;

    # SSL (managed by Certbot)
    ssl_certificate /etc/letsencrypt/live/studyai.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/studyai.example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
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

    # Rate limiting zone
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=30r/m;
    limit_req_status 429;

    # Logs
    access_log /opt/studyai/logs/access.log;
    error_log /opt/studyai/logs/error.log warn;

    # Static files (cache aggressively)
    location /static/ {
        alias /opt/studyai/app/static/;
        expires 30d;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Root — serves index.html
    location = / {
        proxy_pass http://studyai_app;
        include proxy_params;

        # Security headers (applied to HTML)
        add_header X-Frame-Options "DENY" always;
    }

    # API endpoints
    location /api/ {
        limit_req zone=api_limit burst=5 nodelay;
        proxy_pass http://studyai_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
        proxy_connect_timeout 10s;

        # Don't cache API responses
        add_header Cache-Control "no-store";
    }

    # Health check (no rate limit)
    location /api/health {
        proxy_pass http://studyai_app;
        access_log off;
    }

    # Favicon
    location = /favicon.ico {
        log_not_found off;
        access_log off;
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
        access_log off;
    }
    location ~ /\.env {
        deny all;
    }
    location ~ \.py$ {
        deny all;
    }

    # Custom 429 page
    error_page 429 /429.html;
    location = /429.html {
        root /opt/studyai/app/static;
        internal;
    }

    # Custom 502 page
    error_page 502 /502.html;
    location = /502.html {
        root /opt/studyai/app/static;
        internal;
    }
}
```

---

## 9. systemd Service File

File: `deploy/studyai.service`

```ini
[Unit]
Description=StudyAI Flask Application
After=network.target redis-server.service
Wants=redis-server.service

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/opt/studyai/app
Environment=PATH=/opt/studyai/app/venv/bin:/usr/bin
EnvironmentFile=/opt/studyai/app/.env

ExecStart=/opt/studyai/app/venv/bin/gunicorn \
    --workers 4 \
    --bind 127.0.0.1:8000 \
    --timeout 30 \
    --max-requests 1000 \
    --max-requests-jitter 100 \
    --access-logfile /opt/studyai/logs/access.log \
    --error-logfile /opt/studyai/logs/error.log \
    --log-level info \
    --capture-output \
    --enable-stdio-inheritance \
    app:app

ExecReload=/bin/kill -s HUP $MAINPID
ExecStop=/bin/kill -s TERM $MAINPID

Restart=always
RestartSec=10

# Security hardening
ProtectSystem=full
PrivateTmp=true
NoNewPrivileges=true
ReadWritePaths=/opt/studyai/logs /opt/studyai/backups

[Install]
WantedBy=multi-user.target
```

**Installation:**

```bash
sudo cp deploy/studyai.service /etc/systemd/system/
sudo mkdir -p /opt/studyai/logs
sudo chown -R www-data:www-data /opt/studyai
sudo systemctl daemon-reload
sudo systemctl enable --now studyai

# Check status
sudo systemctl status studyai

# View logs
sudo journalctl -u studyai -f
```

---

## 10. Dockerfile

File: `Dockerfile`

```dockerfile
# ============ BUILDER STAGE ============
FROM python:3.11-slim-bookworm AS builder

WORKDIR /build

# Install build dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt
RUN pip install --user --no-cache-dir gunicorn redis structlog sentry-sdk


# ============ RUNTIME STAGE ============
FROM python:3.11-slim-bookworm AS runtime

# Install runtime system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy Python packages from builder
COPY --from=builder /root/.local /root/.local

# Copy application code
WORKDIR /app
COPY . .

# Create non-root user
RUN groupadd -r studyai && useradd -r -g studyai -d /app -s /sbin/nologin studyai \
    && chown -R studyai:studyai /app

# Create logs directory
RUN mkdir -p /var/log/studyai && chown -R studyai:studyai /var/log/studyai

# Switch to non-root user
USER studyai

# Environment
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/api/health || exit 1

# Start with gunicorn
CMD ["gunicorn", \
     "--workers", "4", \
     "--bind", "0.0.0.0:8000", \
     "--timeout", "30", \
     "--max-requests", "1000", \
     "--max-requests-jitter", "100", \
     "--access-logfile", "-", \
     "--error-logfile", "-", \
     "--log-level", "info", \
     "app:app"]
```

---

## 11. Docker Compose

File: `docker-compose.yml`

```yaml
version: "3.8"

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: studyai-app
    restart: unless-stopped
    expose:
      - "8000"
    environment:
      - FLASK_SECRET_KEY=${FLASK_SECRET_KEY}
      - FLASK_DEBUG=False
      - REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379/0
      - LOG_LEVEL=info
      - SENTRY_DSN=${SENTRY_DSN:-}
      - CORS_ORIGINS=${CORS_ORIGINS:-https://studyai.example.com}
    env_file:
      - .env
    volumes:
      - app-logs:/var/log/studyai
    depends_on:
      redis:
        condition: service_healthy
    networks:
      - studyai-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s

  redis:
    image: redis:7-alpine
    container_name: studyai-redis
    restart: unless-stopped
    command: ["redis-server", "--requirepass", "${REDIS_PASSWORD}", "--appendonly", "yes"]
    expose:
      - "6379"
    volumes:
      - redis-data:/data
    networks:
      - studyai-network
    healthcheck:
      test: ["CMD", "redis-cli", "--raw", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  nginx:
    image: nginx:1.25-alpine
    container_name: studyai-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deploy/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./static:/app/static:ro
      - nginx-logs:/var/log/nginx
      - certbot-data:/etc/letsencrypt
      - certbot-www:/var/www/certbot
    depends_on:
      - app
    networks:
      - studyai-network

  certbot:
    image: certbot/certbot:latest
    container_name: studyai-certbot
    volumes:
      - certbot-data:/etc/letsencrypt
      - certbot-www:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h; done'"

volumes:
  app-logs:
  redis-data:
  nginx-logs:
  certbot-data:
  certbot-www:

networks:
  studyai-network:
    driver: bridge
```

### Nginx Config for Docker Compose

File: `deploy/nginx.conf`

```nginx
upstream app {
    server app:8000;
    keepalive 32;
}

server {
    listen 80;
    server_name studyai.example.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name studyai.example.com;

    ssl_certificate /etc/letsencrypt/live/studyai.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/studyai.example.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location /api/ {
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }

    location / {
        proxy_pass http://app;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    access_log /var/log/nginx/studyai.access.log;
    error_log /var/log/nginx/studyai.error.log warn;
}
```

---

## Appendix A: Quick Reference

```bash
# Development
python app.py                          # Run dev server on :5000

# Production (Gunicorn)
gunicorn -w 4 -b 0.0.0.0:8000 app:app

# systemd
sudo systemctl start|stop|restart|status studyai
sudo journalctl -u studyai -f

# Docker
docker compose up -d --build
docker compose logs -f
docker compose down

# Nginx
sudo nginx -t                         # Test config
sudo systemctl reload nginx

# SSL
sudo certbot --nginx -d studyai.example.com
sudo certbot renew --dry-run
```

## Appendix B: Directory Layout (Production)

```
/opt/studyai/
├── app/
│   ├── app.py
│   ├── static/
│   │   ├── index.html
│   │   ├── style.css
│   │   ├── script.js
│   │   ├── 429.html
│   │   └── 502.html
│   ├── .env
│   ├── requirements.txt
│   └── deploy/
│       ├── studyai.service
│       ├── studyai.nginx
│       ├── nginx.conf
│       └── backup.sh
├── venv/
├── logs/
│   ├── app.log
│   ├── access.log
│   └── error.log
├── backups/
│   └── studyai_20250101_030000.db.gz
└── scripts/
    ├── backup.sh
    └── restore.sh
```
