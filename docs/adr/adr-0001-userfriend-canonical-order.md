## ADR-0001: Canonical order for user friendships

**Status**: Accepted  
**Date**: 2026-02-18

---

## Context

We want to store a symmetric friendship between two users without duplicates (`A-B` and `B-A`).

The underlying relation is symmetric from a business point of view, but the database representation uses a composite primary key on two user IDs.

---

## Decision

Before insertion, we enforce a **canonical order** on the pair of user IDs:

- Always store `(min(userId, friendId), max(userId, friendId))`.
- The composite primary key `@@id([userId, friendId])` then guarantees uniqueness.

---

## Consequences

- Any friendship creation must **sort the IDs** before inserting.
- To list the friends of a given user, queries must aggregate:
  - Rows where the user appears in the `userId` column.
  - Rows where the user appears in the `friendId` column.
- This keeps the schema simple (single row per friendship) at the cost of slightly more complex query logic.

---

## Alternatives

- **Store both directions (`A-B` and `B-A`)**
  - Rejected because it duplicates data and requires extra constraints to avoid divergence.
- **Use a surrogate ID for the friendship**
  - Adds an extra column and indirection while the composite key is sufficient and natural here.

---

## Example

```ts
const [a, b] = userId < friendId ? [userId, friendId] : [friendId, userId];
await prisma.userFriend.create({ data: { userId: a, friendId: b } });
```

