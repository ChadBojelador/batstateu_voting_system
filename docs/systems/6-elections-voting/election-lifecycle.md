# Election lifecycle
[← 6. Elections and Voting](README.md) · [Overview](../../README.md) · Next: [Voter list →](voter-list.md)

## Statuses

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingOSA: campus-wide (needs OSA approval)
    Draft --> Filing: org election (setup confirmed by OSA)
    PendingOSA --> Filing
    Filing --> Campaign: filing closes, candidate list published
    Campaign --> Locked: voter list + ballot frozen (campaign freeze)
    Locked --> Voting: first department slot opens
    Voting --> Closed: catch-up window ends
    Closed --> Tallied: count run
    Tallied --> Certified: 2 COMELEC (+ OSA countersign if campus-wide)
    Certified --> Published
```

## Who runs it

- **Campus-wide elections**: OSA appoints COMELEC.
- **Org elections**: the adviser appoints COMELEC and OSA confirms.
- COMELEC members cannot run in the election they manage.

## Acceptance criteria
- [ ] Given a campus-wide election in Draft, then it must go through PendingOSA before Filing.
- [ ] Given a COMELEC member, when they try to file a COC in the same election, then the `not_comelec_of_election` rule fails.
- [ ] Given a setup change after filing opens, then it is saved as a pending admin action until OSA approves it.
- [ ] Given each transition, then it is allowed only from the status shown in the diagram; anything else returns `INVALID_STATE`.
