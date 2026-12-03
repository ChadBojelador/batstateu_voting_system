# System 5: Candidacy (Application for Candidacy / COC)
[← 4. Letter Tracking](4-letter-tracking.md) · [Overview](../README.md) · Next: [6. Elections and Voting →](6-elections-voting.md)

| | |
|---|---|
| **Responsibility** | Accept candidacy applications, apply eligibility rules both automatically and by manual review, support COMELEC review, protests and appeals, and produce the official candidate list |
| **Server module** | `candidacy` |
| **Depends on** | [1. Identity and Access](1-identity-access.md) (Student API, OTP), [2. Organizations](2-organizations.md) (affiliation, membership, officer history) |
| **Used by** | [6. Elections and Voting](6-elections-voting.md): approved candidates become the ballot |

---

## End-to-end flow
```mermaid
sequenceDiagram
    actor S as Student
    participant W as Web app
    participant A as API (candidacy)
    participant D as Student API
    participant C as COMELEC
    S->>W: choose election + position
    W->>A: POST /coc/precheck
    A->>D: fresh lookup (department, program, year, status)
    A->>A: run automatic rules
    A-->>W: rule results ✅/❌ + reasons
    alt any automatic rule fails
        W-->>S: blocked, shows reasons
    else all pass
        S->>W: fill form, upload Certificate of Grades, accept code of conduct
        W->>A: POST /coc (draft → submit with OTP)
        A->>A: re-run rules, store coc_rule_results
        A-->>C: appears in review queue
        C->>A: review: manual rule (COG) pass/fail + decision
        A->>D: fresh lookup again on approval
        A-->>S: Approved / For compliance / Disqualified (+ email)
    end
```

## Application lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit + OTP (within filing window)
    Submitted --> UnderReview
    UnderReview --> ForCompliance: COMELEC returns
    ForCompliance --> UnderReview: student resubmits before deadline
    ForCompliance --> Disqualified: deadline missed
    UnderReview --> Approved: all rules pass + COMELEC approves
    UnderReview --> Disqualified: COMELEC disqualifies (reason required)
    Disqualified --> OnAppeal: student appeals (once)
    OnAppeal --> Approved: OSA grants
    OnAppeal --> Disqualified: OSA upholds (final)
    Approved --> Withdrawn: candidate withdraws (before ballot lock)
    Approved --> Disqualified: protest upheld
```

## Eligibility rule engine
Each position has a list of rules (`position_requirements`). Every rule has a type, parameters and a mode: **auto** (checked by the system) or **manual** (checked by COMELEC).

| Rule | Meaning | Parameters | Mode | Source |
|---|---|---|---|---|
| `affiliation_match` | For department and program orgs, the student must be enrolled in that department or program | from the org | auto | Student API |
| `enrolled` | Currently enrolled, not on leave or dropped | — | auto | Student API |
| `year_level` | For example, president must be 3rd year or higher | min, max | auto | Student API |
| `not_graduating_before_term_end` | Must still be a student when the term ends | term_end | auto | Student API |
| `org_member` | Must be a member of the org | — | auto | `org_members` |
| `prior_officer` (council) | Must be or have been an officer | accepted orgs: `program_dept_only` or `any_accredited` | auto | `org_officers` history |
| `grade_floor` | No grade worse than 3.00 (no 5.00, INC or DRP) in the previous semester | — | **manual** | Uploaded Certificate of Grades (COG) |
| `no_active_sanction` | No active disciplinary case | — | auto | OSA `sanctions` flag |
| `one_position_per_election` | Can run in several elections, but for only one position in each | — | auto | Unique `(election_id, user_id)` |
| `not_comelec_of_election` | COMELEC members cannot run in the election they manage | — | auto | `user_roles` |

### When the rules are checked
```mermaid
flowchart LR
    P[Pre-check] --> F[Filing / submit]
    F --> R[COMELEC approval<br/>fresh API lookup]
    R --> L[Voter list lock<br/>re-check all candidates]
    L -->|changed, e.g. shifted program| X[⚠️ Flag to COMELEC]
```
- **Campus council positions** come with `prior_officer` and `grade_floor` already attached.
- Every result is stored with the evidence it used: `coc_rule_results(application_id, rule, passed, mode, reason, evidence_snapshot, checked_by, checked_at)`.
- **Override**: COMELEC can override a failed rule only with a written reason. The override is recorded on the result and in the audit log.

## Protests and appeals
```mermaid
flowchart TD
    L[Candidate list published] --> P{Protest filed<br/>within N days?}
    P -->|no| OK[Candidate stays]
    P -->|yes, with evidence| C[COMELEC rules]
    C -->|dismissed| OK
    C -->|upheld| DQ[Disqualified]
    DQ --> AP{Appeal? once}
    AP -->|no| END[Final]
    AP -->|yes| OSA[OSA decides - final]
    OSA -->|granted| OK
    OSA -->|upheld| END
```

## Features
- **Filing period**:
  - COMELEC sets the dates, the positions, the seats per position, the rules and the required documents.
  - The default required document is the **Certificate of Grades**.
- **Pre-check**: the student sees ✅ or ❌ for each rule, with the reason, before writing anything.
- **Application form**:
  - Name, SR-Code, program and year are filled in from the Student API and cannot be edited.
  - The student adds a photo, platform, bio and optional party list, and uploads the COG.
  - The student accepts the election code and a sworn declaration, then submits with an OTP.
  - The form can be saved as a draft.
- **Party lists**:
  - COMELEC registers and accredits them.
  - The party list head confirms each member's application.
  - The number of members cannot exceed the number of seats.
- **Review queue**:
  - Applications can be filtered by position and status.
  - For each application, COMELEC sees the automatic rule results and marks each manual rule pass or fail.
  - The decision is Approve, Return for compliance, or Disqualify (with a reason).
- **Two-person approval** (optional setting): two different COMELEC members must approve.
- **Uncontested positions**: one candidate → a Yes or No question on the ballot; the candidate wins with a majority of Yes votes. No candidates → the position is vacant and filled by appointment later.
- **Campaign freeze**: candidate pages and party lists become read-only at ballot lock.
- **Withdrawal** is allowed until ballot lock. Optionally, a party list can substitute a candidate before lock.
- **Notifications** at every status change.

## Data
| Table | Key columns |
|---|---|
| `filing_periods` | election_id, opens_at, closes_at, compliance_deadline, protest_deadline |
| `position_requirements` | position_id, rule, params (json), mode |
| `required_documents` | position_id, doc_type (default: COG) |
| `coc_applications` | id, election_id, position_id, user_id, party_list_id, status, platform, bio, photo_path. Unique on (election_id, user_id). |
| `coc_documents` | application_id, doc_type, file_path, sha256 |
| `coc_rule_results` | See the rule engine section above |
| `coc_reviews` | application_id, reviewer_id, decision, remarks, at (append-only) |
| `party_lists`, `party_list_members` | The party list and its confirmed members |
| `protests`, `appeals` | filer, target, evidence, decision, decided_by |
| `candidates` | Approved candidates, frozen at ballot lock: election_id, position_id, application_id, display data |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| Filing only within the filing window | RPC `submit_coc` checks `filing_periods` |
| One position per election | Unique constraint |
| An ineligible student cannot submit | `submit_coc` requires every automatic rule to pass |
| COMELEC members cannot run in, or review, their own election | Rule `not_comelec_of_election` + review service check |
| The COG stays private | Private bucket; signed URLs only for the applicant and COMELEC; access logged |
| Two-person approval | At least 2 distinct reviewers in `coc_reviews` before Approved |
| Overrides are traceable | A reason is required and written to the audit log |
| Campaign freeze | Updates rejected after the election is Locked |

## Open items
- Default rules for each position (minimum year level and others).
- The deadline N (days) for filing protests.
