# Sign-in
[← 1. Identity and Access](README.md) · [Overview](../../README.md) · Next: [Student directory →](student-directory.md)

## Flow

```mermaid
sequenceDiagram
    actor U as Student
    participant W as Web app
    participant A as API server
    participant G as Supabase Auth (Google)
    participant D as Student API
    U->>W: Sign in with Google
    W->>G: OAuth (hd=g.batstate-u.edu.ph)
    G-->>W: session token
    W->>A: GET /api/me (Bearer)
    A->>A: verify token, check email domain
    A->>D: lookup by email / SR-Code (cached in student_snapshots)
    D-->>A: department, program, year, enrollment status
    A-->>W: profile + roles (+ "verified" flag)
    Note over A: Not found in API → verified=false:<br/>can browse, cannot vote, file a COC or act
```

## Rules
- **Google sign-in** only for `@g.batstate-u.edu.ph` accounts. The domain is enforced by the auth provider and checked again on the server.
- **Step-up sign-in**: voting, approving and certifying require a sign-in within the last 15 minutes (`requireRecentAuth(15m)`). This is separate from the OTP check; see [OTP](otp.md#two-different-checks).
- **Privacy notice and consent** at first sign-in (Data Privacy Act, RA 10173).
- OSA, COMELEC and signatories must enter an OTP at every sign-in (two-factor). See [OTP](otp.md).

## Acceptance criteria
- [ ] Given a `@gmail.com` account, when the user signs in, then the server rejects it with `DOMAIN_NOT_ALLOWED`, even if the OAuth `hd` hint was bypassed.
- [ ] Given a university account found in the Student API, when the user signs in for the first time, then a `users` row and a `student_snapshots` row are created, `verified = true`, and the privacy notice is shown before anything else.
- [ ] Given a university account not found in the Student API, when the user signs in, then they can browse but any action returns `NOT_VERIFIED`.
- [ ] Given a user who signed in 20 minutes ago, when they try to approve a letter, then the API returns `RECENT_AUTH_REQUIRED` and the client asks them to sign in again.
- [ ] Given an OSA admin, when they sign in, then no admin screen loads until an `admin_login` OTP is verified.
