# File storage
[← Shared Platform](README.md) · [Overview](../../README.md) · Next: [Background jobs (pg-boss worker) →](background-jobs.md)

| Bucket | Contents | Access |
|---|---|---|
| `letters` | Letter versions, stamped final PDFs | Org officers, the route's signatories, OSA |
| `coc-documents` | Certificates of Grades and other COC documents | Applicant and COMELEC only (access logged) |
| `event-reports` | Report photos and attachments | Org officers, OSA |
| `photos` | Org logos, candidate photos | Public, read-only |

- All buckets are private except `photos`.
- Files are accessed through short-lived signed URLs.
- File type and size are restricted. A SHA-256 hash is stored for every document.

## Acceptance criteria
- [ ] Given a COG, then only the applicant and COMELEC of that election can get a signed URL, and every access is logged.
- [ ] Given a file over the size limit or of a disallowed type, then the upload is refused.
- [ ] Given a signed URL, then it stops working after 60 seconds.
- [ ] Given any uploaded document, then its SHA-256 is stored.
