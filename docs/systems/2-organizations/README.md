# System 2: Organizations
[← 1. Identity and Access](../1-identity-access/README.md) · [Overview](../../README.md) · Next: [3. Events →](../3-events/README.md)

| | |
|---|---|
| **Responsibility** | The official registry of orgs: their affiliation, officers (with full history) and members |
| **Server module** | `orgs` |
| **Depends on** | [1. Identity and Access](../1-identity-access/README.md) (users, Student API data) |
| **Used by** | [3. Events](../3-events/README.md), [4. Letter Tracking](../4-letter-tracking/README.md), [5. Candidacy](../5-candidacy/README.md) (affiliation, membership, officer history), [6. Elections](../6-elections-voting/README.md) (winners become officers) |

---

## Features
| Feature | What it covers |
|---|---|
| [Accreditation](accreditation.md) | Applying, OSA review, yearly renewal, org status |
| [Affiliation and members](affiliation-and-members.md) | Campus, department or program affiliation; joining and bulk-adding members |
| [Officers](officers.md) | Officer records with term history and turnover after an election |

### Other features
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
- Org extras for v1: fees ledger, accomplishment reports. See [roadmap.md](../../roadmap.md#open-decisions).
