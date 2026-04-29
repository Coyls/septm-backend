# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-04-29

Initial release of the septm backend API.

### Added

**Authentication**
- Full authentication lifecycle: sign-up, sign-in, sign-out
- Cookie-based JWT with automatic access/refresh token rotation
- Email verification on sign-up with resend support
- Forgot password and reset password via secure email link

**User**
- Update display name
- Delete account

**Game**
- Create a game with up to 8 extensions and any number of players (registered users or guests)
- Submit scores per player across 14 point categories
- Game options endpoint serving the full catalogue of extensions, wonders and point types

**Friends**
- Send, accept, reject and cancel friend requests
- Remove an existing friend
- Check relationship status with any user

**Statistics**
- Global statistics: rankings, score distribution, wonder and extension performance, monthly trend, competitiveness
- Personal statistics: same metrics filtered to the authenticated user
- Optional date range filtering (`from` / `to`)

**Infrastructure**
- Multi-stage Docker build — lean production image running as a non-root user
- Single `compose.yml` covering staging and production, configured via environment variables (Traefik + Let's Encrypt)
- Automatic migrations and seed on every deployment via an ephemeral container
- Staging pipeline: auto-deploy on push to `develop`
- Production pipeline: triggered by version tags, paused for manual approval before deploy
- Quality pipeline: lint, type-check and tests on every pull request
- Health endpoint (`GET /health`) for liveness checks
- Weekly backup script with configurable retention

**Security**
- CSRF protection via double-submit cookie on all state-changing routes
- Helmet security headers
- Rate limiting on sensitive endpoints (sign-in, sign-up, password reset, token refresh)
- Argon2 password hashing
- Hash-based refresh token storage — raw tokens never persisted
- CORS restricted to configured origins
- Request body size limit (100 kb)
- Request ID on every response for log correlation
- Sentry error monitoring (5xx only, no PII)

[unreleased]: https://github.com/Coyls/septm-backend/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Coyls/septm-backend/releases/tag/v1.0.0
