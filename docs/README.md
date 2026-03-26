## Documentation

This folder contains concise, practical documentation for **septm-backend**.  
The goal is to quickly answer:

- **How do I run the project?**
- **How do I contribute without breaking things?**
- **How is the API and architecture structured?**
- **What are the key technical decisions and why?**

---

## Structure

- `architecture.md`: high-level backend architecture (NestJS modules, layers, database)
- `architecture/prisma.md`: detailed Prisma and database conventions
- `api.md`: API conventions (base URL, auth, pagination, errors)
- `statistics.md`: statistics endpoints payload reference and chart recommendations
- `adr/`: Architecture Decision Records (ADRs), one file per important decision
- `runbook.md`: how to operate and debug the service (logs, env vars, common issues)

---

## ADR (Architecture Decision Records)

ADRs capture **important, hard-to-reverse decisions** with context and trade-offs.

Write an ADR when a decision is:

- **Hard to undo** (database choice, auth strategy, deployment approach, multi-tenancy)
- **Structuring** (impacts multiple modules/features)
- **Controversial** or has several reasonable options
- Likely to generate **repeated questions/debates**

Do **not** write an ADR for:

- Trivial choices (e.g. “we use Prettier”)
- Local implementation details
- Obvious or imposed choices

Folder: `docs/adr/`  
Format: `NNNN-short-title.md` (see `docs/adr/0001-userfriend-canonical-order.md` for an example).

Each ADR should contain at least:

- **Title** (decision)
- **Status** (Proposed / Accepted / Deprecated / Superseded)
- **Context** (problem, constraints)
- **Decision** (what we do)
- **Consequences** (trade-offs, impacts, risks)
- **Alternatives** (briefly, why they were rejected)
- **Links** (PRs, issues, related docs)