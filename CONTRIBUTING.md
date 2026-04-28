# Contributing

## Prerequisites

- [Node.js](https://nodejs.org/) v24+
- [pnpm](https://pnpm.io/) v10+
- [Docker](https://www.docker.com/) (for the local database)

## Local setup

```bash
# Install dependencies
pnpm install

# Start the local PostgreSQL instance
pnpm run start:local:database

# Copy the environment template and fill in the values
cp .env.example .env

# Run migrations and seed the database
pnpm run prisma:migrate:dev -- init
pnpm run prisma:db:seed

# Start the dev server (watch mode)
pnpm run start:dev
```

The API is available at `http://localhost:3000/api/v1`. Health check: `GET http://localhost:3000/health`.

## Running tests

```bash
pnpm run test          # unit tests
pnpm run test:e2e      # end-to-end tests
```

## Code style

```bash
pnpm run lint          # lint and auto-fix
pnpm run format        # format with Prettier
```

## Commit convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/). Use `pnpm run commit` (Commitizen) for an interactive prompt.

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Opening a pull request

1. Fork the repo and create a branch from `develop`
2. Make your changes
3. Ensure lint and tests pass
4. Open a PR against `develop` — not `main`
5. Describe what the PR does and why
