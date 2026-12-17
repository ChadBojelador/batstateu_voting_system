# Officers
[← 2. Organizations](README.md) · [Overview](../../README.md)

- Each record holds the post, the holder and the term dates.
- Records are kept as history, because the council "officer first" rule depends on them.

## Officer turnover after an election

```mermaid
sequenceDiagram
    participant E as Elections (System 6)
    participant O as Orgs service
    actor A as Adviser / OSA
    E->>O: election certified → winners list
    O->>O: create proposed org_officers rows (source = election)
    O-->>A: confirm turnover
    A->>O: confirm
    O->>O: close outgoing officers' terms, activate new terms, update roles
```

## Acceptance criteria
- [ ] Given a President with an open term, when a second President with overlapping dates is added, then the database rejects it (`SEAT_OCCUPIED`).
- [ ] Given an election is certified, then proposed officer rows (source = election) are created, but nothing changes until the adviser or OSA confirms.
- [ ] Given turnover is confirmed, then outgoing terms get a `term_end`, new terms start, `user_roles` are updated, and no officer row is deleted.
- [ ] Given a student who was an officer two years ago, when the `prior_officer` rule runs, then it passes, using the history.
