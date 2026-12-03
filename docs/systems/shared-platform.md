# Shared Platform
[← 6. Elections and Voting](6-elections-voting.md) · [Overview](../README.md) · Next: [Architecture →](../architecture.md)

| | |
|---|---|
| **Responsibility** | Services that every system uses: notifications, audit log, file storage, background jobs, the academic calendar |
| **Server modules** | `notifications`, `audit`, `files`, `jobs` |

---

## How state changes trigger notifications
```mermaid
flowchart LR
    S2[Orgs] & S3[Events] & S4[Letters] & S5[Candidacy] & S6[Elections] -->|state change| N[notifications service]
    N --> IA[(notifications table<br/>in-app bell)]
    N --> Q[job queue]
    Q --> E[Email provider]
```

## Notifications
- In-app messages are stored in the `notifications` table, and emails are sent through the job queue.
- Typical triggers:
  - A letter arrives at an office, is returned, approved, becomes overdue or is escalated.
  - A COC application changes status, or a protest is filed.
  - Voting opens for the student's slot.
  - Results are published.
  - A post-event report is due or overdue.

## Audit log
- `audit_log(actor_id, action, entity, entity_id, before, after, reason, at)`
- **Insert-only.** No update or delete grants. Kept for each school year.
- Records every privileged action: role changes, accreditation decisions, overrides, voter additions, voids, certifications, route edits.

## File storage
| Bucket | Contents | Access |
|---|---|---|
| `letters` | Letter versions, stamped final PDFs | Org officers, the route's signatories, OSA |
| `coc-documents` | Certificates of Grades and other COC documents | Applicant and COMELEC only (access logged) |
| `event-reports` | Report photos and attachments | Org officers, OSA |
| `photos` | Org logos, candidate photos | Public, read-only |

- All buckets are private except `photos`.
- Files are accessed through short-lived signed URLs.
- File type and size are restricted. A SHA-256 hash is stored for every document.

## Background jobs (pg-boss worker)
| Job | Schedule |
|---|---|
| Send OTP email | On demand (queued) |
| Send notification email | On demand |
| Open and close voting slots | At each slot time |
| Letter overdue and escalation check | Hourly |
| Post-event report deadline check | Hourly |
| Event survey dispatch | When an event ends |
| Stamp the approved letter PDF | On final approval |
| Student API sync (departments, programs) | Nightly |

## Academic terms and calendar
- `academic_terms`: school years and semesters, used for accreditation and officer terms.
- `academic_calendar`: holidays and non-working days, used to count working days for letter deadlines.
- Past school years are kept read-only.
