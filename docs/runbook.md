## Runbook

This runbook collects the minimum operational knowledge required to run and debug **septm-backend** in development and (eventually) production-like environments.

---

## Environment variables

Key environment variables (typically set in `.env`):

- **`DATABASE_URL`**: PostgreSQL connection string.
  - Example: `postgresql://postgres:postgres@localhost:5432/septm`
- **`PORT`**: HTTP port for the API (default: `3000`).
- **`JWT_SECRET`**: secret used to sign JWTs for authentication.

If the service fails to start, verify that:

- `DATABASE_URL` points to a reachable database.
- `JWT_SECRET` is set to a non-empty value.

---

## Local database

Start the local PostgreSQL instance via Docker:

```bash
pnpm run start:local:database
```

Stop it when you are done:

```bash
pnpm run stop:local:database
```

Run Prisma migrations and seed:

```bash
pnpm run prisma:migrate:dev -- <migration-name>
pnpm run prisma:db:seed
```

If migrations or seed fail:

- Check the database logs (Docker container logs).
- Verify `DATABASE_URL`.
- Ensure the Prisma schema under `prisma/` is in sync with the DB.

---

## Starting the service

Development (with watch mode):

```bash
pnpm run start:dev
```

Production-like (build + run compiled code):

```bash
pnpm run build
pnpm run start:prod
```

Health check:

- `GET /health`

If `/health` fails:

- Check that the process is running and listening on the expected port.
- Check database connectivity and configuration.

---

## Logs and error diagnostics

### Request correlation

Each incoming HTTP request is assigned a **`requestId`** via `RequestIdMiddleware`.

- The `requestId` is returned in error responses.
- Use the `requestId` to correlate logs and client-facing errors.

### Error format

All errors are normalized by `HttpExceptionFilter` into a structured JSON response with:

- `statusCode`, `code`, `message`, `details`, `requestId`, `path`, `timestamp`.

See `docs/api.md` and `src/common/errors/error.ts` for details.

---

## Common issues and quick checks

- **API starts but returns 500 on most routes**
  - Check application logs for stack traces.
  - Verify DB connectivity and migrations.
- **Validation errors on requests**
  - Global `ValidationPipe` is strict (`whitelist`, `forbidNonWhitelisted`, `transform`).
  - Ensure request payloads match the DTO definitions exactly.
- **Authentication failures**
  - Verify the `Authorization: Bearer <token>` header.
  - Ensure tokens are signed with the correct `JWT_SECRET` and not expired.

For any significant recurring issue or mitigation strategy, this runbook should be updated with a short, actionable section.

