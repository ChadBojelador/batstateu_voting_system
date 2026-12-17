# QR attendance
[← 3. Events](README.md) · [Overview](../../README.md) · Next: [Post-event compliance →](post-event-compliance.md)

**QR attendance** uses a personal, rotating QR code. Officers can enter an SR-Code manually as a fallback.

## Flow

```mermaid
sequenceDiagram
    actor S as Student
    actor O as Officer (scanner)
    participant A as API
    S->>S: opens "My QR" (signed token, rotates every 30 s)
    O->>A: POST /events/:id/attendance {token}
    A->>A: verify signature + time window,<br/>event is Ongoing, scanner is an officer of the org,<br/>student not already checked in
    A-->>O: ✅ name + photo (officer confirms visually)
    Note over O,A: Fallback: officer types the SR-Code → row marked method=manual
```

## QR token
The QR works offline and can't be reused for long:
- Each user has a random 32-byte `users.qr_secret`. The app downloads it once after sign-in and keeps it in local storage. Signing out, or the user pressing "Reset my QR", rotates it.
- The QR content is `v1.<user_id>.<window>.<mac>`, where `window = floor(unix_time / 30)` and `mac = base64url(HMAC-SHA256(qr_secret, user_id + "." + window))[0..16]`.
- The server recomputes the MAC and accepts `window` within **±1** of its own (up to about 60 s of clock skew).
- A token gets the student checked in to **one event** at most, because of the unique `(event_id, user_id)` constraint. A forwarded screenshot only works for about a minute, and the officer still sees the student's name and photo.
- The RPC `check_in_attendance` does the final checks: the event is Ongoing, the scanner is an officer of the org, and the student hasn't checked in yet.
- A manual SR-Code entry is recorded with `method = manual` and the scanner's ID, so officers who type codes in instead of scanning can be audited.

## Acceptance criteria
- [ ] Given a valid QR from the current or previous 30-second window, when an officer of the org scans it during an Ongoing event, then the student is checked in and the officer sees their name and photo.
- [ ] Given a QR older than about 60 seconds, then `QR_EXPIRED` is returned.
- [ ] Given a student already checked in, when scanned again, then `ALREADY_CHECKED_IN` is returned and no second row is created.
- [ ] Given a scanner who is not an officer of the org, then the check-in is refused.
- [ ] Given a manual SR-Code entry, then the row is saved with `method = manual` and the scanner's ID.
