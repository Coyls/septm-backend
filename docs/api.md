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

Authentication is handled by `AuthModule` using JWT:

- Clients obtain a JWT token (e.g. via an `auth` endpoint).
- The token is then sent on each request via the `Authorization` header:

```http
Authorization: Bearer <access-token>
```

Token lifetime, refresh strategy, and exact auth endpoints should be documented in a dedicated ADR and in this file once finalized.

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

### Auth and user endpoints

The exact shape of `AuthModule` and `UserModule` endpoints (paths, DTOs, responses) should be documented here as they stabilize, for example:

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `GET /api/v1/users/me`

Each endpoint section should briefly describe:

- Purpose
- Request payload/query
- Response payload
- Possible error codes

