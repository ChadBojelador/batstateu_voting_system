# Deadlines and escalation
[← 4. Letter Tracking](README.md) · [Overview](../../README.md) · Next: [Approval stamp and verification →](approval-stamp.md)

```mermaid
flowchart LR
    A[Arrives at office] -->|3 working days| B[Overdue flag on OSA dashboard<br/>+ daily reminder to signatory]
    B -->|7 working days| C[Escalate: alert OSA head]
    C --> D[Still waits for the same signatory<br/>no substitutes, no reassignment]
```
Working days are counted using the `academic_calendar` table, which excludes weekends and holidays. A job checks deadlines every hour.

## Acceptance criteria
- [ ] Given a letter that arrived on a Friday before a Monday holiday, then the working-day count skips the weekend and the holiday.
- [ ] Given 3 working days at one office, then `overdue_at` is set, it shows on the OSA dashboard and the signatory gets a daily reminder.
- [ ] Given 7 working days, then `escalated_at` is set and the OSA head is alerted; the letter still waits for the same signatory.
- [ ] Given the job runs twice in one hour, then no duplicate reminder is sent.
