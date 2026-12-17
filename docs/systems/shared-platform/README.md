# Shared Platform
[← 6. Elections and Voting](../6-elections-voting/README.md) · [Overview](../../README.md) · Next: [Architecture →](../../architecture.md)

| | |
|---|---|
| **Responsibility** | Services that every system uses: notifications, audit log, file storage, background jobs, the academic calendar |
| **Server modules** | `notifications`, `audit`, `files`, `jobs` |

---

## Features
| Feature | What it covers |
|---|---|
| [Notifications](notifications.md) | In-app and email notifications triggered by state changes |
| [Audit log](audit-log.md) | Insert-only record of every privileged action |
| [File storage](file-storage.md) | Buckets, access rules, signed URLs, hashes |
| [Background jobs (pg-boss worker)](background-jobs.md) | Queued and scheduled jobs |
| [Academic terms and calendar](academic-calendar.md) | Terms, holidays and working-day counting |

## Data
| Table | Key columns |
|---|---|
| `notifications` | id, user_id, type, title, body, link, entity, entity_id, read_at, created_at |
| `notification_preferences` | user_id, type, email_enabled |
| `audit_log` | id, actor_id, action, entity, entity_id, before, after, reason, ip, at. **Insert-only.** |
| `files` | id, bucket, path, owner_id, mime_type, size_bytes, sha256, uploaded_at |
| `academic_terms` | id, school_year (e.g. 2026-2027), semester (1, 2, summer), starts_on, ends_on, is_current |
| `academic_calendar` | date, kind (holiday / non_working / special_working), description |

See [database-schema.md](../../specs/database-schema.md) for types and constraints.
