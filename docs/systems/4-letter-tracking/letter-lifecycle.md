# Letter lifecycle
[← 4. Letter Tracking](README.md) · [Overview](../../README.md) · Next: [Routing →](routing.md)

- **Letter types**: activity proposal, venue request, budget request, excuse letter, general letter.
- **Tracking numbers** such as `ORG-2026-0001`.
- **Live status**: "Currently at: Dean's Office, day 2", plus the full timeline of actions with remarks.
- **Versions**: a returned letter is resubmitted as v2, v3 and so on. Earlier versions are kept.

## Statuses

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: officer submits (tracking no. assigned)
    Submitted --> InReview: routed to step 1
    InReview --> InReview: step approved → next step
    InReview --> Returned: signatory returns with remarks
    Returned --> InReview: resubmitted as new version (restarts at step 1)
    InReview --> Rejected: signatory rejects
    InReview --> Approved: last step approved
    Approved --> [*]
    Rejected --> [*]
```

## Acceptance criteria
- [ ] Given a draft letter, when it is submitted, then it gets the next tracking number for the org and year (`ORG-2026-0001`) and moves to step 1.
- [ ] Given a returned letter, when the officer uploads a new file, then version 2 is created, version 1 is kept, and the route restarts at step 1.
- [ ] Given any letter, then the timeline shows every action with actor, office, remarks and time, and the current office with days spent there.
- [ ] Given an Approved or Rejected letter, then no further action is possible.
