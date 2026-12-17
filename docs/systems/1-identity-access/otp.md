# OTP (one-time code)
[← 1. Identity and Access](README.md) · [Overview](../../README.md)

## Flow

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

## OTP service
- A 6-digit code, stored only as a hash.
- It expires after 5 minutes and allows at most 5 attempts.
- A user can request at most 3 codes per 15 minutes.

## Where OTP is required
| Purpose | Who | What a verified code unlocks |
|---|---|---|
| `vote` | Students | A 20-minute voting session for one election (see [Casting a vote](../6-elections-voting/casting-a-vote.md)) |
| `coc_submit` | Students | Submitting one COC application, within 5 minutes |
| `admin_login` | OSA, COMELEC, signatories | Two-factor sign-in for the session |

## Two different checks
- `requireRecentAuth(15m)` checks **when the user signed in** (step-up sign-in). Used for voting, approving and certifying.
- `requireRecentOtp(purpose)` checks that **an OTP for that purpose was verified** recently. Used for admin sign-in and COC submit.
- A route can need both. Voting needs a recent sign-in and a voting session.

## Acceptance criteria
- [ ] Given a code was requested, then only its hash is stored and the plain code appears only in the email.
- [ ] Given 5 wrong attempts, when a 6th is made, then `OTP_ATTEMPTS_EXCEEDED` is returned, even if the code is right.
- [ ] Given 3 codes requested in 15 minutes, when a 4th is requested, then `OTP_SEND_LIMIT` is returned and no email is queued.
- [ ] Given a code older than 5 minutes, when it is entered, then `OTP_EXPIRED` is returned.
- [ ] Given a code for purpose `coc_submit`, when it is used to open a voting session, then it is rejected.
