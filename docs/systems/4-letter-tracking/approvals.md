# Approval at one step
[← 4. Letter Tracking](README.md) · [Overview](../../README.md) · Next: [Deadlines and escalation →](deadlines-and-escalation.md)

```mermaid
sequenceDiagram
    actor O as Officer
    actor S as Signatory
    participant A as API
    participant DB as Postgres
    participant Q as Job worker
    O->>A: submit letter + PDF
    A->>DB: create letter, version 1, resolve route, tracking no.
    A->>Q: notify step-1 office
    S->>A: POST /letters/:id/actions {approve | return | reject, remarks}
    A->>DB: rpc act_on_letter(...)
    Note over DB: checks: actor signs for current step's office,<br/>actor is not an officer of the org,<br/>letter is InReview → append letter_actions,<br/>advance / return / reject
    alt last step approved
        A->>Q: build stamped PDF + notify officer
    else returned
        A->>Q: notify officer with remarks
    end
```

## Acceptance criteria
- [ ] Given a letter at step 2, when a signatory of the step-1 office acts, then `NOT_CURRENT_STEP` is returned.
- [ ] Given a signatory who is also an officer of the letter's org, when they approve, then `CONFLICT_OF_INTEREST` is returned.
- [ ] Given a return or reject without remarks, then `REMARKS_REQUIRED` is returned.
- [ ] Given the last step is approved, then the letter is Approved, the stamped PDF job is queued, and the officer is notified.
- [ ] Given any action, then a `letter_actions` row is inserted and no existing row can be updated or deleted.
