# ADR-0007 - Player Identity Model

## Status

Accepted

## Context

A game contains players.

A player can represent:

- either a registered user
- or a guest who has not signed up yet

A single user can be linked to multiple players.

We want to allow a guest to participate using an email address, and later attach their existing players to a newly created user account when they sign up.

## Decision

We model a single `Player` entity in the database.

The `userId` and `email` fields are individually nullable, but a `Player` must always have at least one of them:

- `userId` is set for a known player
- `email` is set for an unknown player

Functionally, this means there are two categories of players:

- known player
- unknown player

However, these categories are not represented as separate tables or distinct models.

## Domain Invariants

- a `Player` must never have both `userId = null` and `email = null`
- a `Player` with `userId != null` is considered a known player
- a `Player` with `userId == null` and `email != null` is considered an unknown player
- when a user account is created, players associated with the same email may be attached to that user

## Consequences

### Advantages

- simpler data model
- less duplication
- more direct attachment flow when a guest signs up
- avoids an artificial type hierarchy

### Drawbacks

- the known/unknown distinction is implicit
- the invariant must be documented clearly
- the rule must be enforced at the application level and ideally at the database level

## Alternatives Considered

### Separate models

Example: `RegisteredPlayer` and `GuestPlayer`

Rejected because:

- it adds unnecessary complexity to the domain model
- it makes queries and business logic heavier
- it does not provide enough value compared to a single unified `Player` model

## Implementation Notes

This rule must be enforced:

- at the application level
- and ideally at the database level with a constraint

Recommended database invariant:

```sql
CHECK ("userId" IS NOT NULL OR "email" IS NOT NULL)
```
