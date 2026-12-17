# Eligibility rule engine
[← 5. Candidacy](README.md) · [Overview](../../README.md) · Next: [COMELEC review →](review.md)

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

## When the rules are checked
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

## Acceptance criteria
- [ ] Given a department org election, when a student from another department pre-checks, then `affiliation_match` fails.
- [ ] Given a council position, then `prior_officer` and `grade_floor` are attached by default.
- [ ] Given a COMELEC override of a failed rule, then a reason is required, and it is stored on the result and in the audit log.
- [ ] Given the election locks, when a candidate has since shifted program, then COMELEC is flagged; the candidate is not removed automatically.
- [ ] Given each rule result, then it stores the evidence snapshot it used.
