# Approval stamp and verification
[← 4. Letter Tracking](README.md) · [Overview](../../README.md)

When the last step is approved, the job worker builds the final PDF:
- the original PDF,
- an **approval page** listing every signatory with name, office and timestamp,
- a **QR code** pointing to `/verify/letter/:trackingNo`, a public page that confirms the letter is genuine and approved and shows the file's hash.

## Acceptance criteria
- [ ] Given a letter is fully approved, then the final PDF has the original pages, an approval page listing every signatory with office and time, and a QR to the verify page.
- [ ] Given the verify page is opened with a valid tracking number, then it shows the status, signatories and file hash, without signing in.
- [ ] Given a modified PDF, when its hash is compared with the verify page, then it does not match.
- [ ] Given an unknown tracking number, then the verify page shows not found.
