# Background jobs (pg-boss worker)
[← Shared Platform](README.md) · [Overview](../../README.md) · Next: [Academic terms and calendar →](academic-calendar.md)

## Queued jobs (on demand)
| Job | Trigger |
|---|---|
| Send OTP email | OTP requested |
| Send notification email | Any notification with an email channel |
| Stamp the approved letter PDF | Last step of a letter approved |
| Event survey dispatch | Event moves to AwaitingReport |
| Build and cache the ballot payload | Election moves to Locked |
| Re-check all candidates against the Student API | Election moves to Locked; changes are flagged to COMELEC |

## Scheduled jobs (status transitions and checks)
Each status change done by a job goes through the same service function a person would use, so the audit log and notifications behave the same way.

| Job | Schedule | What it does |
|---|---|---|
| Voting slot open and close | At each slot's `opens_at` / `closes_at` | Locked → Voting at the first slot; Voting → Closed when the catch-up window ends |
| Filing period close | At `filing_periods.closes_at` | Filing → Campaign once COMELEC has published the candidate list; otherwise alerts COMELEC |
| COC compliance deadline | Every 15 min | ForCompliance → Disqualified when `compliance_deadline` has passed (reason: "compliance deadline missed") |
| Protest window close | Every 15 min | Rejects new protests after `protest_deadline` (the API also checks this) |
| Event start and end | Every 5 min | Approved → Ongoing at `starts_at`; Ongoing → AwaitingReport at `ends_at` (sets `report_due_at`) |
| Post-event report deadline | Hourly | AwaitingReport → Overdue after `report_due_at`; notifies officers |
| Letter overdue and escalation | Hourly | Sets `overdue_at` after 3 working days and `escalated_at` after 7; daily reminder to the signatory |
| Accreditation expiry | Daily at 00:30 | Accredited / Probation → Expired when the accreditation's academic term ends |
| Officer term end | Daily at 00:30 | Ends `user_roles` rows whose `ends_at` has passed |
| Student API sync | Nightly | Syncs departments and programs |
| Expired OTP and voting session cleanup | Daily | Deletes expired `otp_codes` and `voting_sessions` (they are not audit records) |
| Data retention | Weekly | Applies [data-retention.md](../../data-retention.md) |

## Rules for jobs
- Every job is **idempotent**: running it twice changes nothing the second time.
- Scheduled jobs use pg-boss singleton keys, so only one worker runs each job at a time.
- A failed job retries with backoff (3 tries), then alerts the monitoring channel.

## Acceptance criteria
- [ ] Given any scheduled job runs twice for the same period, then the second run changes nothing.
- [ ] Given two worker instances, then each scheduled job runs on only one of them.
- [ ] Given a job fails 3 times, then monitoring is alerted.
- [ ] Given a status change made by a job, then it goes through the same service function as a manual change (audit log and notifications included).
