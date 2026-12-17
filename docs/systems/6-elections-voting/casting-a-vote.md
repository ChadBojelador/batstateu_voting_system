# Casting a vote
[← 6. Elections and Voting](README.md) · [Overview](../../README.md) · Next: [Ballot secrecy →](ballot-secrecy.md)

## Flow

```mermaid
sequenceDiagram
    actor S as Student
    participant W as Web app
    participant A as API (voting)
    participant Q as Job worker
    participant DB as Postgres
    S->>W: "Vote"
    W->>A: POST /elections/:id/otp
    A->>DB: is the student in election_voters? in their slot? not voted yet?
    A->>Q: enqueue OTP email
    Q-->>S: email with code
    S->>W: enter code
    W->>A: POST /elections/:id/voting-session {otp}
    A->>DB: verify OTP (purpose = vote), mark it used,<br/>create voting_sessions row (expires in 20 min)
    A-->>W: voting session token
    W->>A: GET /elections/:id/ballot (cached payload)
    S->>W: choose, review, submit
    W->>W: generate receipt_nonce (128-bit random), keep it until a receipt is shown
    W->>A: POST /elections/:id/ballots {choices, session_token, receipt_nonce}
    A->>DB: rpc cast_ballot(...)
    Note over DB: ONE transaction:<br/>1. verify voting session, slot window, election status<br/>2. INSERT voter_participation (unique election_id+user_id)<br/>3. validate seat limits per position<br/>4. INSERT ballots (receipt_code = hash(receipt_nonce)) + ballot_choices (no user_id)<br/>5. increment one random turnout counter shard
    DB-->>A: receipt_code
    A-->>W: receipt code
    Note over S: Later: /verify/ballot/:receipt shows "counted" (never the choices)
```

## Why a voting session instead of the OTP
An OTP lasts 5 minutes, and a student can take longer than that to read and fill in the ballot. Verifying the OTP therefore opens a **voting session**:
- The session token is random, stored only as a hash in `voting_sessions`, bound to one user and one election, and expires after **20 minutes**.
- `cast_ballot` checks the session and marks it used in the same transaction.
- If the session expires before the student submits, the student requests a new OTP. The choices stay in the browser, so nothing is lost.

## Receipts and safe retries
The receipt is derived from a secret only the voter's browser holds, so the server never stores anything that links a voter to a receipt:
1. Before submitting, the browser generates a random `receipt_nonce` and keeps it in session storage until the receipt is shown.
2. `cast_ballot` stores only `receipt_code = base32(sha256(receipt_nonce))[0..16]` on the ballot.
3. **Retry with the same nonce** (network drop, double tap): participation already exists, so `cast_ballot` recomputes the receipt from the nonce, finds the ballot with that `receipt_code` and returns it. No second ballot is written.
4. **Already voted, different nonce** (another device, cleared browser): `cast_ballot` returns `ALREADY_VOTED` with the participation time, but **no receipt**. The server can't find the receipt, and that is what keeps the ballot secret.
5. The receipt is shown on screen and can be saved or printed. It is **never emailed**, because the email log would link the student to the receipt.

## Ballot content
- Positions are shown in order, each with its seat count.
- A voter can choose up to the seat count, or skip (abstain).
- A position with one candidate is shown as a **Yes or No** question.
- A position with no candidates does not appear (it is vacant).
- The ballot has a review screen before submitting. A submitted ballot cannot be changed.

## Acceptance criteria
- [ ] Given a verified vote OTP, then a voting session valid for 20 minutes is created, and the OTP cannot be used again.
- [ ] Given a student who takes 12 minutes on the ballot, when they submit, then the vote is accepted (the session is still valid).
- [ ] Given 50 parallel submissions from one voter with the same nonce, then exactly 1 ballot exists and all 50 return the same receipt.
- [ ] Given a voter who already voted, when they submit from another device with a new nonce, then `ALREADY_VOTED` is returned with no receipt.
- [ ] Given more choices than seats for a position, then `OVER_VOTE` is returned and nothing is written.
- [ ] Given a successful vote, then the receipt is shown on screen and is not emailed.
