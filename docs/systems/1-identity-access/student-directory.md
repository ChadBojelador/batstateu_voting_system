# Student directory
[← 1. Identity and Access](README.md) · [Overview](../../README.md) · Next: [OTP (one-time code) →](otp.md)

The **directory module** (`directory`) wraps the Student API:
- `student_snapshots` caches API data for a short time (TTL).
- Filing and approving a candidacy (COC) always fetch fresh data.
- Every eligibility decision stores the snapshot it used.
- Departments and programs are synced every night.

## Acceptance criteria
- [ ] Given a snapshot younger than 24 h, when the user signs in, then the Student API is not called.
- [ ] Given any COC pre-check, submit or approval, then the Student API is called fresh, and the snapshot used is stored with the rule results.
- [ ] Given the Student API is down, when a user with an existing snapshot signs in, then sign-in succeeds using that snapshot.
- [ ] Given the nightly sync, when a new program appears in the Student API, then it is added to `programs`, and a removed one is marked inactive, never deleted.
