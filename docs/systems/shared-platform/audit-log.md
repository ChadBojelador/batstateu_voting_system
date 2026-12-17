# Audit log
[← Shared Platform](README.md) · [Overview](../../README.md) · Next: [File storage →](file-storage.md)

- `audit_log(actor_id, action, entity, entity_id, before, after, reason, at)`
- **Insert-only.** No update or delete grants. Kept for each school year.
- Records every privileged action: role changes, accreditation decisions, overrides, voter additions, voids, certifications, route edits.

## Acceptance criteria
- [ ] Given any privileged action (role change, accreditation, override, voter added, void, certification, route edit), then an `audit_log` row is written with actor, before, after and reason.
- [ ] Given any database role, then an update or delete on `audit_log` fails.
- [ ] Given a status change made by a job, then it is logged with `actor_id = null`.
