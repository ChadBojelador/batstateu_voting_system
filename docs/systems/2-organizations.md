# System 2: Organizations
[← 1. Identity and Access](1-identity-access.md) · [Overview](../README.md) · Next: [3. Events →](3-events.md)

| | |
|---|---|
| **Responsibility** | The official registry of orgs: their affiliation, officers (with full history) and members |
| **Server module** | `orgs` |
| **Depends on** | [1. Identity and Access](1-identity-access.md) (users, Student API data) |
| **Used by** | [3. Events](3-events.md), [4. Letter Tracking](4-letter-tracking.md), [5. Candidacy](5-candidacy.md) (affiliation, membership, officer history), [6. Elections](6-elections-voting.md) (winners become officers) |

---

## Accreditation lifecycle
```mermaid
stateDiagram-v2
    [*] --> Applied
    Applied --> UnderReview
    UnderReview --> Accredited: OSA approves
    UnderReview --> Returned: OSA returns with remarks
    Returned --> UnderReview: resubmit
    Accredited --> Probation: OSA action
    Probation --> Accredited
    Accredited --> Expired: school year ends
    Expired --> Applied: renewal
    Accredited --> Inactive: OSA action
```

## Org affiliation decides who takes part
```mermaid
flowchart LR
    O[Organization] --> T{affiliation_type}
    T -->|campus| C[Any enrolled student<br/>can join / run / vote]
    T -->|department| D[Only students of<br/>that department]
    T -->|program| P[Only students of<br/>that program]
```

## Officer turnover after an election
```mermaid
sequenceDiagram
    participant E as Elections (System 6)
    participant O as Orgs service
    actor A as Adviser / OSA
    E->>O: election certified → winners list
    O->>O: create proposed org_officers rows (source = election)
    O-->>A: confirm turnover
    A->>O: confirm
    O->>O: close outgoing officers' terms, activate new terms, update roles
```

## Features
- **Accreditation**:
  - An org applies with documents, and OSA reviews and decides.
  - Accreditation is renewed every school year.
  - An org's status is Accredited, Probation, Expired or Inactive.
- **Profile**: name, logo, description, category (academic, non-academic, council, interest) and adviser.
- **Affiliation**: `campus`, `department` (department_id) or `program` (program_id).
- **Officers**:
  - Each record holds the post, the holder and the term dates.
  - Records are kept as history, because the council "officer first" rule depends on them.
- **Members**:
  - A student requests to join and an officer approves, or an officer bulk-adds members by SR-Code.
  - For department and program orgs, the Student API must confirm the student belongs to that department or program.
- **Announcements**: sent to members, or campus-wide with OSA approval.

## Data
| Table | Key columns |
|---|---|
| `organizations` | id, name, category, affiliation_type, department_id, program_id, adviser_user_id, status |
| `org_accreditations` | org_id, academic_term_id, status, documents, decided_by, remarks |
| `org_officers` | org_id, user_id, post, is_single_seat, term_start, term_end, source (election / appointment) |
| `org_members` | org_id, user_id, status, joined_at |
| `announcements` | org_id (null = campus), body, audience, approved_by |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| Only accredited, active orgs can hold events, send letters or run elections | `requireActiveOrg` in those services + a database check in the RPCs |
| A single-seat post has only one active holder at a time | Exclusion constraint on `(org_id, post)` with overlapping terms where `is_single_seat` |
| Department and program orgs admit only their own students | Service check against `student_snapshots` |
| Officer history cannot be rewritten | Terms are closed (by setting `term_end`), never deleted |

## Open items
- Org extras for v1: fees ledger, accomplishment reports. See [roadmap.md](../roadmap.md#open-decisions).
