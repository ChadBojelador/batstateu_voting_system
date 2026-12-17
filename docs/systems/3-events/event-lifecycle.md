# Event lifecycle
[← 3. Events](README.md) · [Overview](../../README.md) · Next: [Event types and routing conditions →](event-types.md)

- Officers create an event with title, dates, venue, description, poster and type flags.
- The event is linked to an **Activity Proposal letter**. It appears on the public campus calendar only after that letter is fully approved. See [Letter Tracking](../4-letter-tracking/README.md).

## Statuses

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

## Acceptance criteria
- [ ] Given a draft event, when its Activity Proposal letter is submitted, then the event becomes PendingApproval.
- [ ] Given the letter is fully approved, then the event becomes Approved and appears on the public calendar; before that, it never does.
- [ ] Given the letter is returned, then the event goes back to Draft; if rejected, the event becomes Rejected.
- [ ] Given an Approved event, when `starts_at` passes, then the job sets it to Ongoing; when `ends_at` passes, AwaitingReport with `report_due_at` set.
