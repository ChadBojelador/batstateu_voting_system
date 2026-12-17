# Post-event compliance
[← 3. Events](README.md) · [Overview](../../README.md)

Post-event reports have a deadline, and an org with an overdue report cannot submit new proposals.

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

## Acceptance criteria
- [ ] Given an event ends, then a survey is sent to everyone who checked in.
- [ ] Given the report is not submitted by `report_due_at`, then the event becomes Overdue and the officers are notified.
- [ ] Given the org has an Overdue event, when an officer submits a new Activity Proposal, then `OVERDUE_REPORT_BLOCK` is returned; other letter types are still allowed.
- [ ] Given the overdue report is submitted, then the event becomes Completed and the block is lifted immediately.
- [ ] Given a submitted report, then its attendance sheet is generated from the check-ins, not uploaded.
