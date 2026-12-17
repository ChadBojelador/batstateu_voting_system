# COMELEC review
[← 5. Candidacy](README.md) · [Overview](../../README.md) · Next: [Party lists →](party-lists.md)

## Review queue
- Applications can be filtered by position and status.
- For each application, COMELEC sees the automatic rule results and marks each manual rule pass or fail.
- The decision is Approve, Return for compliance, or Disqualify (with a reason).

## Two-person approval
Optional setting: two different COMELEC members must approve.

## Acceptance criteria
- [ ] Given an application, then the reviewer sees every automatic result and must mark each manual rule pass or fail before deciding.
- [ ] Given two-person approval is on, when one COMELEC member approves, then the status stays UnderReview until a different member approves.
- [ ] Given a COMELEC member who is a candidate in the same election, when they review, then `CONFLICT_OF_INTEREST` is returned.
- [ ] Given a Disqualify or Return decision without remarks, then it is refused.
