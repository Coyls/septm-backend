# Deployment Guide

This document covers everything needed to deploy septm from scratch — staging and production.

---

## Prerequisites

### VPS

The following must already be running on the VPS before any deployment:

- **Traefik** reverse proxy with a Docker network named `traefik_proxy` and a Let's Encrypt cert resolver named `letsencrypt`
- **PostgreSQL** accessible on Docker networks:
  - `septm_db` for production
  - `septm_dev` for staging
- **Docker** with Buildx support

### Directory structure on the VPS

```
/srv/projects/septm-backend/
├── prod/
│   └── .env        # Production secrets — create manually, never commit
└── staging/
    └── .env        # Staging secrets — create manually, never commit
```

### DockerHub

A DockerHub repository accessible by the CI. Images are pushed as:

- `<DOCKERHUB_USERNAME>/septm-backend:prod-latest`
- `<DOCKERHUB_USERNAME>/septm-backend:staging-latest`

---

## GitHub Actions secrets

Set these in **Settings → Secrets and variables → Actions**:

| Secret               | Description                                                                      |
| -------------------- | -------------------------------------------------------------------------------- |
| `DOCKERHUB_USERNAME` | DockerHub username                                                               |
| `DOCKERHUB_TOKEN`    | DockerHub access token                                                           |
| `VPS_HOST`           | VPS IP or hostname                                                               |
| `VPS_SSH_PORT`       | SSH port (usually `22`)                                                          |
| `VPS_USER`           | SSH user on the VPS                                                              |
| `VPS_SSH_KEY`        | Private SSH key (the VPS must have the matching public key in `authorized_keys`) |

---

## GitHub environment: `production`

The production workflow requires a manual approval gate before deploying.

1. Go to **Settings → Environments → New environment**
2. Name it `production`
3. Add required reviewers
4. The `production.yml` workflow will pause and wait for approval before running migrations and deploying

---

## Environment variables

Both `.env` files follow the same structure. Copy `.env.example` from `septm-backend/` as a starting point.

Generate secrets with:

```bash
openssl rand -base64 64
```

### Backend `.env`

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/septm?schema=public"
DATABASE_POOL_MAX=10

# JWT
JWT_ACCESS_SECRET=""        # openssl rand -base64 64
JWT_ACCESS_EXPIRES_IN=900   # seconds
JWT_REFRESH_SECRET=""       # openssl rand -base64 64
JWT_REFRESH_EXPIRES_IN=2592000
REFRESH_TOKEN_HASH_SECRET="" # openssl rand -base64 64
JWT_ISSUER="septm-api"
JWT_AUDIENCE="septm-web"

# CSRF
CSRF_SECRET=""              # openssl rand -base64 64
CRCF_EXPIRE_IN=604800

# Email verification
EMAIL_VERIFICATION_SECRET="" # openssl rand -base64 64
EMAIL_VERIFICATION_EXPIRES_IN=259200

# Password reset
PASSWORD_RESET_SECRET=""    # openssl rand -base64 64
PASSWORD_RESET_EXPIRES_IN=3600

# CORS — comma-separated, no trailing slash
CORS_ORIGINS="https://septm.xyz"             # prod
# CORS_ORIGINS="https://dev.septm.xyz"       # staging

# Email
RESEND_API_KEY=""
MAIL_FROM="noreply@septm.xyz"
FRONTEND_URL="https://septm.xyz"            # prod
# FRONTEND_URL="https://dev.septm.xyz"      # staging

# Monitoring (optional)
SENTRY_DSN=""

# Docker Compose (used by compose.yml)
DOCKERHUB_USERNAME=""
APP_IMAGE_TAG="prod-latest"                 # or staging-latest
APP_DOMAIN="api.septm.xyz"                  # or staging-api.septm.xyz
APP_ROUTER_NAME="septm-prod"                # or septm-staging
TRAEFIK_NETWORK="traefik_proxy"
TRAEFIK_CERTRESOLVER="letsencrypt"
DB_NETWORK="septm_db"                       # or septm_dev
```

### Frontend `.env`

```bash
NEXT_PUBLIC_API_URL=/api/v1
API_INTERNAL_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_CONTACT_EMAIL=contact@septm.xyz
NEXT_PUBLIC_SENTRY_DSN=""
SENTRY_AUTH_TOKEN=""        # for source map upload in CI
```

---

## Deploying to staging

Push to the `develop` branch. The `staging.yml` workflow runs automatically:

1. Builds and pushes Docker image to DockerHub
2. SSHs into the VPS, runs database migrations
3. Pulls the new image and restarts the container

No manual action required.

---

## Deploying to production

Tag a commit on `main`:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The `production.yml` workflow:

1. Builds and pushes Docker image tagged `prod-latest`, `prod-<sha>`, and `v1.0.0`
2. **Pauses for manual approval** (GitHub environment gate)
3. SSHs into the VPS, runs database migrations
4. Pulls the new image and restarts the container
5. Health checks `https://api.septm.xyz/health` for up to 2 minutes

---

## Database migrations

Migrations run automatically as part of every deployment via an ephemeral Docker container (the `migrate` stage in the Dockerfile). No manual `prisma migrate` command is needed on the VPS.

Migration files are in `septm-backend/prisma/migrations/`.

---

## Rollback

If a production deployment needs to be rolled back:

1. SSH into the VPS
2. Edit `/srv/projects/septm-backend/prod/.env` and set `APP_IMAGE_TAG` to the previous image SHA (visible in DockerHub or the previous CI run)
3. Run:

```bash
cd /srv/projects/septm-backend/prod
docker compose pull app
docker compose up -d
```

> Database migrations are not automatically reversed. If the new migration is destructive, a manual rollback of the database is required before rolling back the app.

---

## Health check

```bash
curl https://api.septm.xyz/health   # production
curl https://staging-api.septm.xyz/health   # staging
```

Returns `200 OK` when the app is running and the database is reachable.

---

## Database backups

Weekly backup of the production database, retained for 1 month (4 backups).

### Setup

1. Copy the script to the VPS:

```bash
scp scripts/backup-db.sh user@vps:/srv/scripts/backup-db.sh
chmod +x /srv/scripts/backup-db.sh
```

2. Edit `/srv/scripts/backup-db.sh` and set `DB_NAME` to match your production database name (the name in `DATABASE_URL`).

3. Register the weekly cron (runs every Sunday at 3 AM):

```bash
crontab -e
# add:
0 3 * * 0 /srv/scripts/backup-db.sh >> /var/log/septm-backup.log 2>&1
```

### Restore

```bash
gunzip -c /srv/backups/septm/<file>.sql.gz | docker exec -i -u postgres postgres psql -d septm_prod
```
