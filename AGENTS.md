# septm-backend

NestJS API · PostgreSQL · Prisma · pnpm

## Key conventions

- New features → isolated module in `src/modules/`
- DB: `snake_case` via `@map` · App: `camelCase` — never bypass this
- IDs: `nanoid(21)` via `@default(nanoid(21))`
- Commits: Conventional Commits (`pnpm dlx cz`)

## Docs

- Architecture: `docs/architecture.md`
- Prisma conventions: `docs/architecture/prisma.md`
- API conventions: `docs/api.md`
- ADRs: `docs/adr/`
