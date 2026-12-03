# System 6: Elections and Voting
[← 5. Candidacy](5-candidacy.md) · [Overview](../README.md) · Next: [Shared platform →](shared-platform.md)

| | |
|---|---|
| **Responsibility** | Set up elections, lock the voter list, run voting in department slots with an OTP, keep ballots secret, then tally, certify and publish |
| **Server modules** | `elections` (setup, certification, results) and `voting` (the high-traffic path, kept lean) |
| **Depends on** | [1. Identity and Access](1-identity-access.md) (Student API, OTP), [5. Candidacy](5-candidacy.md) (approved candidates) |
| **Used by** | [2. Organizations](2-organizations.md): certified winners become the next officers |

---

## Election lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingOSA: campus-wide (needs OSA approval)
    Draft --> Filing: org election (setup confirmed by OSA)
    PendingOSA --> Filing
    Filing --> Campaign: filing closes, candidate list published
    Campaign --> Locked: voter list + ballot frozen (campaign freeze)
    Locked --> Voting: first department slot opens
    Voting --> Closed: catch-up window ends
    Closed --> Tallied: count run
    Tallied --> Certified: 2 COMELEC (+ OSA countersign if campus-wide)
    Certified --> Published
```

## Who runs it
- **Campus-wide elections**: OSA appoints COMELEC.
- **Org elections**: the adviser appoints COMELEC and OSA confirms.
- COMELEC members cannot run in the election they manage.

## Who can vote
| Election scope | Voter list built from |
|---|---|
| Program org | Students of the program (Student API) |
| Department org | Students of the department (Student API) |
| Campus council | All enrolled students (Student API) |

When the election is Locked, the voter list is **frozen** into `election_voters`. Adding a voter after that requires a logged COMELEC action with a reason.

## Voting slots
```mermaid
gantt
    title Example campus council voting day
    dateFormat HH:mm
    axisFormat %H:%M
    section Slots
    College of Engineering      :08:00, 2h
    College of Architecture     :10:00, 2h
    College of Informatics      :13:00, 2h
    College of Industrial Tech  :15:00, 2h
    Catch-up window (everyone not yet voted) :17:00, 3h
```
- Each department votes in its own slot.
- A final **catch-up window** lets anyone who has not voted yet cast a ballot.
- Slots spread the load across the day. See [scale-and-security.md](../scale-and-security.md).

## Casting a vote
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
    W->>A: GET /elections/:id/ballot (cached payload)
    S->>W: choose, review, submit
    W->>A: POST /elections/:id/ballots {choices, otp, idempotency_key}
    A->>DB: rpc cast_ballot(...)
    Note over DB: ONE transaction:<br/>1. verify OTP, slot window, election status<br/>2. INSERT voter_participation (unique election_id+user_id)<br/>3. validate seat limits per position<br/>4. INSERT ballots + ballot_choices (no user_id)<br/>5. increment turnout counters
    DB-->>A: receipt_code
    A-->>W: receipt code
    Note over S: Later: /verify/ballot/:receipt shows "counted" (never the choices)
```

## How ballots stay secret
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
- `cast_at` is rounded (for example, to 10 minutes) and ballot IDs are random UUIDs. Voters can't be matched to ballots by insert order or by timestamp.

## Ballot content
- Positions are shown in order, each with its seat count.
- A voter can choose up to the seat count, or skip (abstain).
- A position with one candidate is shown as a **Yes or No** question.
- A position with no candidates does not appear (it is vacant).
- The ballot has a review screen before submitting. A submitted ballot cannot be changed.

## Results and certification
```mermaid
flowchart LR
    C[Closed] --> T[tally_election RPC<br/>refuses unless Closed]
    T --> R[Draft results]
    R --> C1[COMELEC member 1 certifies]
    C1 --> C2[COMELEC member 2 certifies]
    C2 -->|campus-wide| O[OSA countersigns]
    C2 -->|org election| P
    O --> P[Published publicly<br/>full counts + PDF + hash]
    P --> TO[Winners → officer turnover<br/>in System 2]
```
- While voting is open, only **turnout** is visible, never vote counts.
- COMELEC breaks ties manually and must record the reason.

## Data
| Table | Key columns |
|---|---|
| `elections` | id, scope_type, scope_id, title, status, term_start, term_end |
| `positions` | election_id, name, seats, order, is_yes_no (set at lock) |
| `voting_slots` | election_id, department_id (null = catch-up), opens_at, closes_at |
| `election_voters` | election_id, user_id, department_id. Primary key (election_id, user_id). |
| `voter_participation` | election_id, user_id, voted_at, idempotency_key. **Unique (election_id, user_id).** |
| `ballots`, `ballot_choices` | See the secrecy model above |
| `turnout_counters` | election_id, department_id, program_id, count |
| `election_certifications` | election_id, certifier_id, role, at |
| `election_results` | election_id, snapshot_json, sha256, published_at |
| `election_admin_actions` | Every setup change, added voter or voided record, with its reason (append-only) |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| One vote per student | Unique constraint + the `cast_ballot` transaction |
| Voting only in the student's own slot or the catch-up window | `cast_ballot` checks `voting_slots` against `election_voters.department_id` |
| OTP before the ballot | `cast_ballot` verifies the OTP hash in the same transaction |
| Seat limits are respected; abstaining is allowed | `cast_ballot` validation |
| No vote counts while voting is open | The tally RPC checks the election status |
| Candidate pages frozen once voting opens | Candidate and party list updates are rejected after Locked |
| Nothing is deleted | No delete grants; records are voided with a reason |
| Setup changes after filing opens need OSA approval | `election_admin_actions` + approval flag |
| Results need two-person certification | 2 distinct COMELEC members (+ OSA countersign for campus-wide) |
| Safe retries | The idempotency key returns the same receipt |
| Anyone can check their ballot was counted | Public `/verify/ballot/:receipt` |
