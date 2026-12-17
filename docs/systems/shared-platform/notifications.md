# Notifications
[← Shared Platform](README.md) · [Overview](../../README.md) · Next: [Audit log →](audit-log.md)

## How state changes trigger notifications

```mermaid
flowchart LR
    S2[Orgs] & S3[Events] & S4[Letters] & S5[Candidacy] & S6[Elections] -->|state change| N[notifications service]
    N --> IA[(notifications table<br/>in-app bell)]
    N --> Q[job queue]
    Q --> E[Email provider]
```

## Details

- In-app messages are stored in the `notifications` table, and emails are sent through the job queue.
- Typical triggers:
  - A letter arrives at an office, is returned, approved, becomes overdue or is escalated.
  - A COC application changes status, or a protest is filed.
  - Voting opens for the student's slot.
  - Results are published.
  - A post-event report is due or overdue.

## Acceptance criteria
- [ ] Given any state change listed above, then the user sees an in-app notification, and an email is queued unless they turned that type off.
- [ ] Given the email provider is down, then emails retry and in-app notifications are unaffected.
- [ ] Given OTP emails, then they cannot be turned off in preferences.
