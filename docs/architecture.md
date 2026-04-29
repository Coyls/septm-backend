## Architecture overview

**septm-backend** is a modular NestJS application that exposes an HTTP API backed by PostgreSQL and Prisma.

At a high level:

- **NestJS** provides the application framework (modules, controllers, providers).
- **Prisma** acts as the data access layer over PostgreSQL.
- **Global concerns** such as validation, error handling, and request correlation are applied globally.

---

## NestJS modules and responsibilities

- **`AppModule`**
  - Root module wiring the rest of the application.
  - Registers global middleware and controllers.
- **`HealthModule`**
  - Exposes the `/health` endpoint.
  - Used for liveness/readiness checks.
- **`UserModule`**
  - Manages users (creation, lookup, profile, etc.).
  - Encapsulates user-related services, DTOs, and persistence.
- **`AuthModule`**
  - Handles authentication (JWT + cookie-based) and related guards/strategies.
  - Issues and validates access/refresh tokens stored in HTTP-only cookies.
- **`GameModule`**
  - Manages game creation, scoring, and game history.
- **`FriendRequestModule`**
  - Handles friend requests and the friends social graph.
- **`StatisticModule`**
  - Exposes global and per-user game statistics endpoints.
- **`EmailModule`**
  - Internal module. Sends transactional emails (verification, password reset) via Resend.
- **`SecurityModule`**
  - Internal module. Provides `PasswordHasherService` and `TokenHasherService` (argon2-based).

As the project grows, new features should be added as **isolated modules** with clear responsibilities.

---

## Application bootstrap

Bootstrap happens in `src/main.ts`:

- **Global prefix**: all API routes are prefixed with `api/v1` (except `/health`).
- **Security middleware** (applied in order):
  - `helmet()` — sets secure HTTP headers.
  - `express.json / urlencoded` — request body parsing, limited to 100kb.
  - `cookieParser()` — parses cookies (required for JWT and CSRF).
  - `sessionIdMiddleware` — attaches a stable session ID cookie (`sid`) to each request.
  - `doubleCsrfProtection` — CSRF protection on all state-changing routes. `/api/v1/auth/refresh` is explicitly exempt (secured by signed JWT + token rotation instead).
  - CORS — origins configured via `CORS_ORIGINS` env var (comma-separated).
- **Validation**:
  - `ValidationPipe` is applied globally.
  - `whitelist: true` → strips unknown properties.
  - `forbidNonWhitelisted: true` → rejects unknown properties.
  - `forbidUnknownValues: true` → rejects unknown payloads.
  - `transform: true` → automatically transforms payloads to DTO classes.
- **Error handling**:
  - `HttpExceptionFilter` is applied globally to normalize error responses.
- **Shutdown hooks**:
  - `app.enableShutdownHooks()` ensures proper cleanup (DB connections, etc.).

Base URL (by default):

- `http://localhost:${PORT}/api/v1`
- Health check: `http://localhost:${PORT}/health`

---

## Middleware, error format, and observability

### Session ID middleware

`sessionIdMiddleware` sets a stable `sid` cookie on every request. This cookie is used by the double-CSRF mechanism as a per-session binding — it is not the access token.

### Request ID middleware

`RequestIdMiddleware` is applied to all routes:

- Attaches a unique `requestId` to each incoming request.
- The `requestId` is included in the error response body.

This makes it easier to correlate logs and API responses.

### Global error filter

`HttpExceptionFilter` converts thrown exceptions into a normalized `ErrorResponse`:

- `statusCode`: HTTP status code.
- `code`: application error code (e.g. `BAD_REQUEST`, `UNAUTHORIZED`, `INTERNAL_ERROR`).
- `message`: high-level message (`"Request failed"`, `"Internal server error"`, etc.).
- `details`: optional list of detailed messages (e.g. validation errors).
- `requestId`: ID attached by the request ID middleware.
- `path`: request path.
- `timestamp`: ISO 8601 timestamp.

See `src/common/errors/error.ts` for the canonical error shape and codes.

---

## Database and Prisma

The project uses:

- **PostgreSQL** as the primary database.
- **Prisma** as the ORM / database toolkit.

Prisma configuration:

- Schema and models are under `prisma/` (including modular schema files).
- `prisma generate`, `migrate`, `db seed` are wired through `package.json` scripts.
- A Postgres instance for local development can be started via:

```bash
pnpm run start:local:database
```

For detailed naming conventions, relationships, IDs, and timestamps, see:

- `docs/architecture/prisma.md`

---

## Extensibility and boundaries

When adding new features:

- Create a **dedicated Nest module** (`FeatureModule`) with:
  - Controllers (HTTP boundary)
  - Services (business logic)
  - Repositories or Prisma services (data access)
- Keep cross-cutting concerns (auth, logging, validation, error handling) **global** or in shared modules.
- If a design decision is **hard to reverse** or **structuring**, capture it in an ADR under `docs/adr/`.

