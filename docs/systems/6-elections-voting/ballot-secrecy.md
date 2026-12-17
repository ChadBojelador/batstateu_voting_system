# Ballot secrecy
[← 6. Elections and Voting](README.md) · [Overview](../../README.md) · Next: [Results and certification →](results-and-certification.md)

```mermaid
erDiagram
    election_voters ||--o| voter_participation : "may vote once"
    voter_participation {
        uuid election_id
        uuid user_id
        timestamptz voted_at
    }
    ballots ||--|{ ballot_choices : contains
    ballots {
        uuid id
        uuid election_id
        text receipt_code
        timestamptz cast_at_rounded
    }
    ballot_choices {
        uuid ballot_id
        uuid position_id
        uuid candidate_id
        text yes_no
    }
```
- No column or foreign key links `voter_participation` (who voted) to `ballots` (what was voted).
- `cast_at` is rounded (for example, to 10 minutes) and ballot IDs are random UUIDs, so ballots can't be matched to voters by ID or by timestamp.
- `receipt_code` is a hash of a nonce that only the voter's browser holds. `voter_participation` stores no idempotency key or anything else derived from it. See [Casting a vote](casting-a-vote.md#receipts-and-safe-retries).
- `voting_sessions` holds user_id but never the ballot or receipt.

## Known limits and mitigations
Random IDs and rounded times do not hide everything. A database administrator could still try to match rows by **insert order**:

| Leak | Mitigation |
|---|---|
| Physical row order (`ctid`) and WAL order of `ballots` vs `voter_participation` | No API ever exposes `ctid` or WAL; the tally and exports sort ballots by `receipt_code`; database superuser access is limited to named staff and logged |
| Statement logs that contain `cast_ballot` arguments | Statement logging is turned off for the `voting` role; errors log the error code only, never the choices or nonce |
| Application logs and error tracking | The voting module never logs choices, nonce, receipt or session token |
| Backups | Backups are encrypted and access is logged (see [data retention](../../data-retention.md)) |
| Tiny electorates (for example, a program org with 8 voters) | Results are published only as totals, never broken down by department or program |

## Acceptance criteria
- [ ] Given the schema, then no column, foreign key, sequence or exact timestamp connects `voter_participation` or `voting_sessions` to `ballots` or `ballot_choices` (checked by a schema test).
- [ ] Given the full database after a mock election, when an auditor tries to match voters to ballots using any column, then they can't.
- [ ] Given application logs and error tracking after a mock election, then they contain no choices, nonces, receipts or session tokens.
- [ ] Given a receipt on the public verify page, then it shows "counted" and never the choices.
