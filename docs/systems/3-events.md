# System 3: Events
[← 2. Organizations](2-organizations.md) · [Overview](../README.md) · Next: [4. Letter Tracking →](4-letter-tracking.md)

| | |
|---|---|
| **Responsibility** | Event proposals linked to letters, typed requirements, QR attendance and post-event compliance |
| **Server module** | `events` |
| **Depends on** | [2. Organizations](2-organizations.md) (accredited org, officers), [4. Letter Tracking](4-letter-tracking.md) (proposal approval) |
| **Used by** | [4. Letter Tracking](4-letter-tracking.md): overdue reports block new proposals |

---

## Event lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingApproval: proposal letter submitted
    PendingApproval --> Approved: letter fully approved
    PendingApproval --> Draft: letter returned
    PendingApproval --> Rejected: letter rejected
    Approved --> Ongoing: event date
    Ongoing --> AwaitingReport: event ends
    AwaitingReport --> Completed: report submitted
    AwaitingReport --> Overdue: deadline passed
    Overdue --> Completed: report submitted
```

## Event types and their routing conditions
An event can have several types; for example, off-campus with fees.

| Type flag | Adds to the proposal letter route | Required fields |
|---|---|---|
| `on_campus` | Venue reservation office | venue |
| `off_campus` / `overnight` | Campus Director | parent consent forms, participant list |
| `online` | — | platform link |
| `with_fees` | Finance | budget breakdown |

## Attendance flow
```mermaid
sequenceDiagram
    actor S as Student
    actor O as Officer (scanner)
    participant A as API
    S->>S: opens "My QR" (signed token, rotates every 30 s)
    O->>A: POST /events/:id/attendance {token}
    A->>A: verify signature + time window,<br/>event is Ongoing, scanner is an officer of the org,<br/>student not already checked in
    A-->>O: ✅ name + photo (officer confirms visually)
    Note over O,A: Fallback: officer types the SR-Code → row marked method=manual
```

## Post-event compliance
```mermaid
flowchart LR
    E[Event ends] --> R{Report submitted<br/>within N days?}
    R -->|yes| C[Completed]
    R -->|no| O[Overdue]
    O --> B[🚫 Org cannot submit<br/>new Activity Proposals]
    O -->|report filed| C
    C --> U[Block lifted]
```
The post-event report has three parts:
1. A narrative report with photos.
2. An attendance sheet, generated automatically from the check-ins.
3. Evaluation results from a survey sent to attendees automatically when the event ends.

## Features
- Officers create an event with title, dates, venue, description, poster and type flags.
- The event is linked to an **Activity Proposal letter**. It appears on the public campus calendar only after that letter is fully approved.
- **QR attendance** uses a personal, rotating QR code. Officers can enter an SR-Code manually as a fallback.
- Post-event reports have a deadline, and an org with an overdue report cannot submit new proposals.

## Data
| Table | Key columns |
|---|---|
| `events` | id, org_id, title, starts_at, ends_at, venue, type_flags[], status, proposal_letter_id, report_due_at |
| `event_attendance` | event_id, user_id, method (qr / manual), scanned_by, scanned_at. Unique on (event_id, user_id). |
| `event_reports` | event_id, narrative, photo_files[], submitted_at |
| `event_surveys`, `event_survey_responses` | The evaluation form and its answers |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| An event reaches the calendar only when its proposal letter is approved | The event status changes only through the letter approval hook |
| An org with an overdue report cannot submit new proposals | Submit check in the `letters` service: the org has no event with `status = 'overdue'` |
| QR codes cannot be reused or screenshotted | Rotating signed token with short validity; one check-in per student |
| Only accredited orgs can hold events | `requireActiveOrg` |

## Open items
- The deadline N (days after the event) for post-event reports.
- Whether events with fees need a liquidation report for Finance.
