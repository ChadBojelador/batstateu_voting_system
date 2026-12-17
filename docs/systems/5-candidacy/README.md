# System 5: Candidacy (Application for Candidacy / COC)
[← 4. Letter Tracking](../4-letter-tracking/README.md) · [Overview](../../README.md) · Next: [6. Elections and Voting →](../6-elections-voting/README.md)

| | |
|---|---|
| **Responsibility** | Accept candidacy applications, apply eligibility rules both automatically and by manual review, support COMELEC review, protests and appeals, and produce the official candidate list |
| **Server module** | `candidacy` |
| **Depends on** | [1. Identity and Access](../1-identity-access/README.md) (Student API, OTP), [2. Organizations](../2-organizations/README.md) (affiliation, membership, officer history) |
| **Used by** | [6. Elections and Voting](../6-elections-voting/README.md): approved candidates become the ballot |

---

## Features
| Feature | What it covers |
|---|---|
| [Filing an application](filing.md) | Filing period, pre-check, the application form, end-to-end flow |
| [Application lifecycle](application-lifecycle.md) | Application statuses, withdrawal, notifications |
| [Eligibility rule engine](eligibility-rules.md) | Rule types, auto vs manual mode, when rules are checked, overrides |
| [COMELEC review](review.md) | Review queue, decisions, optional two-person approval |
| [Party lists](party-lists.md) | Registration, member confirmation, seat limit |
| [Protests and appeals](protests-and-appeals.md) | Protest window, COMELEC ruling, one appeal to OSA |

### Other features
- **Uncontested positions**: one candidate → a Yes or No question on the ballot; the candidate wins with a majority of Yes votes. No candidates → the position is vacant and filled by appointment later.
- **Campaign freeze**: candidate pages and party lists become read-only at ballot lock.

## Data
| Table | Key columns |
|---|---|
| `filing_periods` | election_id, opens_at, closes_at, compliance_deadline, protest_deadline |
| `position_requirements` | position_id, rule, params (json), mode |
| `required_documents` | position_id, doc_type (default: COG) |
| `coc_applications` | id, election_id, position_id, user_id, party_list_id, status, platform, bio, photo_path. Unique on (election_id, user_id). |
| `coc_documents` | application_id, doc_type, file_path, sha256 |
| `coc_rule_results` | See [Eligibility rule engine](eligibility-rules.md) |
| `coc_reviews` | application_id, reviewer_id, decision, remarks, at (append-only) |
| `party_lists`, `party_list_members` | The party list and its confirmed members |
| `protests`, `appeals` | filer, target, evidence, decision, decided_by |
| `candidates` | Approved candidates, frozen at ballot lock: election_id, position_id, application_id, display data |
| `sanctions` | id, user_id, case_ref, description, starts_at, ends_at (null = open), recorded_by, lifted_by, lifted_at. Managed by OSA; read by the `no_active_sanction` rule. |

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
