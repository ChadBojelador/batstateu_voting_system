# System 1: Identity and Access
[← Back to overview](../../README.md) · Next: [2. Organizations →](../2-organizations/README.md)

| | |
|---|---|
| **Responsibility** | Sign in university users, fill in their profile from the Student API, assign scoped roles, and require an OTP for sensitive actions |
| **Server modules** | `auth`, `directory` |
| **Depends on** | University Student API, Supabase Auth |
| **Used by** | Every other system |

---

## Features
| Feature | What it covers |
|---|---|
| [Sign-in](sign-in.md) | Google sign-in, profile from the Student API, step-up sign-in, privacy consent |
| [Student directory](student-directory.md) | The `directory` module that wraps and caches the University Student API |
| [OTP (one-time code)](otp.md) | Code generation, limits, and where an OTP is required |

## Data
| Table | Key columns |
|---|---|
| `users` | id, auth_user_id, email, sr_code, verified, consent_at, qr_secret (for [attendance QR](../3-events/attendance.md)) |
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
| Two-factor sign-in for admins | Login flow + `requireRecentOtp('admin_login')` |
| Recent sign-in for sensitive actions | `requireRecentAuth(15m)`: the Supabase session was issued within the last 15 minutes |
| OTP before a COC submit | `requireRecentOtp('coc_submit')`: an OTP for that purpose was verified within the last 5 minutes |
| OTP before voting | Voting session (see [Casting a vote](../6-elections-voting/casting-a-vote.md)), not a middleware |
| OTP abuse | Hashed codes, expiry, attempt and send limits, rate limits per user and IP |

## Open items
- Student API contract: endpoints, fields (including expected graduation), authentication method, rate limits. See [roadmap.md](../../roadmap.md#open-decisions).
