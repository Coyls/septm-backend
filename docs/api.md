## API overview

This document describes how to consume the **septm-backend** HTTP API: base URLs, conventions, and error format.

For a complete, machine-readable description (OpenAPI/Swagger), use the NestJS tooling once it is wired to this project (not yet configured).

---

## Base URL and versioning

- **Base URL**: `http://localhost:${PORT}/api/v1`
  - `${PORT}` defaults to `3000` (see `PORT` in `.env`).
- **Health check** (no prefix): `GET /health`

Versioning strategy:

- Path-based: the current version is `v1`, exposed as `/api/v1/...`.
- New breaking versions should be added as `/api/v2`, etc.

---

## Authentication

Authentication is **cookie-based**. Tokens are stored in HTTP-only cookies set by the server — clients never handle tokens directly.

- `access_token` cookie — short-lived JWT (15 min). Sent automatically by the browser on every request.
- `refresh_token` cookie — long-lived (30 days). Used only to rotate the access token via `POST /auth/refresh`.

All routes are protected by default via a global `JwtAuthGuard`. Routes decorated with `@Public()` are exempt.

### CSRF

All state-changing requests require a valid CSRF token (double-submit cookie pattern). The CSRF token is obtained from the `x-csrf-token` response header after the first request. `POST /auth/refresh` is exempt from CSRF (secured by signed JWT + token rotation).

---

## Request and response conventions

- **Content type**: JSON (`application/json`) for both requests and responses.
- **Field naming**: camelCase in the API payloads.
- **Dates**: ISO 8601 strings in UTC (e.g. `2026-02-18T12:34:56.789Z`).

### Pagination

The default pagination strategy should be:

- `limit` and `offset` query parameters (e.g. `?limit=20&offset=0`),
  or a cursor-based strategy if/when introduced.

Once a concrete choice is implemented in the codebase, this section should be updated and, if the decision is structuring, captured in an ADR (e.g. `ADR-000X-api-pagination-strategy`).

---

## Error format

All unhandled errors and explicit HTTP exceptions are normalized by `HttpExceptionFilter` into a structured JSON response:

```json
{
  "statusCode": 400,
  "code": "BAD_REQUEST",
  "message": "Request failed",
  "details": ["field \"email\" must be an email"],
  "requestId": "c7f8c2a0-d9d1-4a3d-9d51-8f36f63be1bf",
  "path": "/api/v1/users",
  "timestamp": "2026-02-18T12:34:56.789Z"
}
```

Fields:

- **`statusCode`**: HTTP status code.
- **`code`**: application-level error code (`ErrorCode` enum).
- **`message`**: high-level, human-readable message.
- **`details`**: optional array of detailed messages (e.g. validation errors).
- **`requestId`**: correlation ID for the request (added by middleware).
- **`path`**: HTTP path that was called.
- **`timestamp`**: ISO 8601 timestamp.

Default codes by status are defined in `src/common/errors/error.ts`:

- 400 → `BAD_REQUEST`
- 401 → `UNAUTHORIZED`
- 403 → `FORBIDDEN`
- 404 → `NOT_FOUND`
- 409 → `CONFLICT`
- 500 → `INTERNAL_ERROR`

Validation errors (from `ValidationPipe`) are also normalized through this mechanism, with messages extracted from the underlying payload.

---

## Examples

### Health check

```http
GET /health
```

Used by load balancers/orchestrators to verify that the service is alive.

### Auth endpoints

| Method | Path | Auth | Rate limit | Description |
|--------|------|------|------------|-------------|
| `POST` | `/auth/signup` | Public | 10/min | Create account. Sets auth cookies. |
| `POST` | `/auth/signin` | Public | 10/min | Login. Sets auth cookies. |
| `POST` | `/auth/refresh` | Public (RefreshGuard) | 10/min | Rotate access + refresh tokens. CSRF exempt. |
| `POST` | `/auth/refresh/signout` | Public | — | Revoke refresh token. Clears auth cookies. |
| `GET` | `/auth/me` | Required | — | Return current user profile. |
| `GET` | `/auth/verify-email` | Public | — | Verify email via `?token=` query param. |
| `POST` | `/auth/resend-verification` | Required | 3/min | Resend verification email. |
| `POST` | `/auth/forgot-password` | Public | 5/min | Send password reset email. |
| `POST` | `/auth/reset-password` | Public | 5/min | Reset password via token. |

