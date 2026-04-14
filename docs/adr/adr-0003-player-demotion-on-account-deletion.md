# ADR-0003 - Player demotion to unknown on account deletion

## Status

Accepted

## Context

When a user deletes their account, some of their `Player` records may be linked to past games.

Per ADR-0002, a `Player` is either:

- a **known player**: `userId != null`
- an **unknown player**: `userId == null`, `unknownEmail != null`

Deleting a user without handling their linked players would violate the domain invariant that every `Player` must have at least one of `userId` or `unknownEmail` set.

Additionally, game history (scores, wonders, points) must remain intact regardless of account deletion.

## Decision

On account deletion, before removing the `User` row, all linked `Player` records are **demoted to unknown players**:

- `userId` is set to `null`
- `unknownEmail` is set to the user's email address

Both operations are executed in a single database transaction with the `User` deletion to guarantee atomicity.

## Domain Invariants

This decision preserves the invariants defined in ADR-0002:

- no `Player` ends up with both `userId == null` and `unknownEmail == null`
- game history is never lost due to an account deletion
- a demoted player can be re-attached to a new account if the same email signs up again (existing re-attachment flow)

## Consequences

### Advantages

- game history is fully preserved
- the `Player` model invariant is never violated
- the demoted player remains eligible for future re-attachment
- consistent with how guest players already work

### Drawbacks

- the deleted user's email is retained in the `unknownEmail` column of past `Player` records
- depending on privacy requirements (e.g. GDPR right to erasure), a separate email anonymisation step may be needed in the future

## Alternatives Considered

### Cascade delete players on user deletion

Rejected because:

- it destroys game history (scores, points, wonders) for all games the user participated in
- other players in those games lose part of their game record

### SetNull without setting unknownEmail

Rejected because:

- it produces `Player` rows with both `userId == null` and `unknownEmail == null`
- this directly violates the domain invariant defined in ADR-0002

### Block account deletion if the user has linked players

Rejected because:

- it is a poor user experience
- it makes account deletion impossible for any active user

## Implementation Notes

The demotion is handled in a single transaction in `UserRepository.deleteById`:

```ts
await this.prisma.$transaction([
  this.prisma.player.updateMany({
    where: { userId },
    data: { userId: null, unknownEmail: email },
  }),
  this.prisma.user.delete({ where: { id: userId } }),
]);
```

The Prisma schema uses `onDelete: SetNull` on `Player.userId` as a safety net for direct database-level deletions, but the application-level transaction is the authoritative path and is the only one that sets `unknownEmail`.
