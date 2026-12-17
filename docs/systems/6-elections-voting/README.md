# System 6: Elections and Voting
[← 5. Candidacy](../5-candidacy/README.md) · [Overview](../../README.md) · Next: [Shared platform →](../shared-platform/README.md)

| | |
|---|---|
| **Responsibility** | Set up elections, lock the voter list, run voting in department slots with an OTP, keep ballots secret, then tally, certify and publish |
| **Server modules** | `elections` (setup, certification, results) and `voting` (the high-traffic path, kept lean) |
| **Depends on** | [1. Identity and Access](../1-identity-access/README.md) (Student API, OTP), [5. Candidacy](../5-candidacy/README.md) (approved candidates) |
| **Used by** | [2. Organizations](../2-organizations/README.md): certified winners become the next officers |

---

## Features
| Feature | What it covers |
|---|---|
| [Election lifecycle](election-lifecycle.md) | Statuses from draft to published, and who runs the election |
| [Voter list](voter-list.md) | Who can vote and how the list is frozen at lock |
| [Voting slots](voting-slots.md) | Department slots and the catch-up window |
| [Casting a vote](casting-a-vote.md) | OTP, ballot content, the `cast_ballot` transaction, receipts |
| [Ballot secrecy](ballot-secrecy.md) | The schema that keeps who voted apart from what was voted |
| [Results and certification](results-and-certification.md) | Tally, two-person certification, publishing, officer turnover |

## Data
| Table | Key columns |
|---|---|
| `elections` | id, scope_type, scope_id, title, status, term_start, term_end |
| `positions` | election_id, name, seats, order, is_yes_no (set at lock) |
| `voting_slots` | election_id, department_id (null = catch-up), opens_at, closes_at |
| `election_voters` | election_id, user_id, department_id. Primary key (election_id, user_id). |
| `voting_sessions` | id, election_id, user_id, token_hash, expires_at, used_at. Opened by a verified OTP, used once by `cast_ballot`. |
| `voter_participation` | election_id, user_id, voted_at. **Unique (election_id, user_id).** No idempotency key or receipt. |
| `ballots`, `ballot_choices` | See [Ballot secrecy](ballot-secrecy.md) |
| `turnout_counters` | election_id, department_id, program_id, shard (0–15), count. Turnout = sum over shards. |
| `election_certifications` | election_id, certifier_id, role, at |
| `election_results` | election_id, snapshot_json, sha256, published_at |
| `election_admin_actions` | id, election_id, actor_id, action, target_type, target_id, before, after, reason, requires_osa, approved_by, approved_at, at. Every setup change, added voter or voided record (append-only). |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| One vote per student | Unique constraint + the `cast_ballot` transaction |
| Voting only in the student's own slot or the catch-up window | `cast_ballot` checks `voting_slots` against `election_voters.department_id` |
| OTP before the ballot | A verified OTP opens a 20-minute voting session; `cast_ballot` checks and uses the session in the same transaction |
| Seat limits are respected; abstaining is allowed | `cast_ballot` validation |
| No vote counts while voting is open | The tally RPC checks the election status |
| Candidate pages frozen once voting opens | Candidate and party list updates are rejected after Locked |
| Nothing is deleted | No delete grants; records are voided with a reason |
| Setup changes after filing opens need OSA approval | `election_admin_actions` + approval flag |
| Results need two-person certification | 2 distinct COMELEC members (+ OSA countersign for campus-wide) |
| Safe retries without linking voter to ballot | The receipt is a hash of a nonce held only by the browser; a retry with the same nonce returns the same receipt, and nothing on the server links the voter to it |
| No turnout hotspot | Counter increments go to one of 16 shard rows per department and program |
| Anyone can check their ballot was counted | Public `/verify/ballot/:receipt` |
