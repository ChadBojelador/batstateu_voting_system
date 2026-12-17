# Affiliation and members
[← 2. Organizations](README.md) · [Overview](../../README.md) · Next: [Officers →](officers.md)

## Org affiliation decides who takes part

```mermaid
flowchart LR
    O[Organization] --> T{affiliation_type}
    T -->|campus| C[Any enrolled student<br/>can join / run / vote]
    T -->|department| D[Only students of<br/>that department]
    T -->|program| P[Only students of<br/>that program]
```

- **Affiliation**: `campus`, `department` (department_id) or `program` (program_id).

## Members
- A student requests to join and an officer approves, or an officer bulk-adds members by SR-Code.
- For department and program orgs, the Student API must confirm the student belongs to that department or program.

## Acceptance criteria
- [ ] Given a program org, when a student from another program asks to join, then `AFFILIATION_MISMATCH` is returned.
- [ ] Given a bulk add of 50 SR-Codes where 3 are from another department, then 47 are added and the 3 are listed as rejected with the reason.
- [ ] Given a campus org, then any enrolled student can request to join.
- [ ] Given a pending join request, when an officer approves it, then the student becomes an active member and is notified.
