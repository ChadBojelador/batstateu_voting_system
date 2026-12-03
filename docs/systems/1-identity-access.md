# System 1: Identity and Access
[← Back to overview](../README.md) · Next: [2. Organizations →](2-organizations.md)

| | |
|---|---|
| **Responsibility** | Sign in university users, fill in their profile from the Student API, assign scoped roles, and require an OTP for sensitive actions |
| **Server modules** | `auth`, `directory` |
| **Depends on** | University Student API, Supabase Auth |
| **Used by** | Every other system |

---

## Sign-in flow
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

## OTP (one-time code) flow
```mermaid
sequenceDiagram
    actor U as User
    participant A as API
    participant Q as Job worker
    participant E as Email provider
    U->>A: request code (purpose = vote | coc_submit | admin_login)
    A->>A: check send limit (3 per 15 min)
    A->>A: store hash(code), expires in 5 min
    A->>Q: enqueue email
    Q->>E: send
    E-->>U: email with 6-digit code
    U->>A: submit code with action
    A->>A: compare hash, attempts ≤ 5, not expired, not used
    A-->>U: action allowed / rejected
```

## Features
- **Google sign-in** only for `@g.batstate-u.edu.ph` accounts. The domain is enforced by the auth provider and checked again on the server.
- **Directory module** (`directory`) wraps the Student API:
  - `student_snapshots` caches API data for a short time (TTL).
  - Filing and approving a candidacy (COC) always fetch fresh data.
  - Every eligibility decision stores the snapshot it used.
  - Departments and programs are synced every night.
- **OTP service**:
  - A 6-digit code, stored only as a hash.
  - It expires after 5 minutes and allows at most 5 attempts.
  - A user can request at most 3 codes per 15 minutes.
- **Where OTP is required:**
  - Students: before voting and before submitting a COC.
  - OSA, COMELEC and signatories: at every sign-in (two-factor).
- **Step-up sign-in**: voting, approving and certifying require a sign-in within the last 15 minutes.
- **Privacy notice and consent** at first sign-in (Data Privacy Act, RA 10173).

## Data
| Table | Key columns |
|---|---|
| `users` | id, auth_user_id, email, sr_code, verified, consent_at |
| `student_snapshots` | sr_code, department_id, program_id, year_level, enrollment_status, expected_graduation, fetched_at, raw_json |
| `user_roles` | user_id, role, scope_type (org / office / election / campus), scope_id, starts_at, ends_at |
| `otp_codes` | user_id, purpose, code_hash, expires_at, attempts, used_at |
| `departments`, `programs` | Synced nightly from the Student API |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| Sign-in limited to the university domain | Auth provider setting + server check |
| Unverified users cannot act | `requireVerified` middleware |
| Roles only apply within their scope | `requireRole(role, scopeResolver)` middleware, with RLS as a second layer |
| Two-factor sign-in for admins | Login flow + `requireRecentOtp` |
| Recent sign-in for sensitive actions | `requireRecentAuth(15m)` |
| OTP abuse | Hashed codes, expiry, attempt and send limits, rate limits per user and IP |

## Open items
- Student API contract: endpoints, fields (including expected graduation), authentication method, rate limits. See [roadmap.md](../roadmap.md#open-decisions).
