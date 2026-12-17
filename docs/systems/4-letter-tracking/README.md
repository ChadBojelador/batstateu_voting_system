# System 4: Letter Tracking
[← 3. Events](../3-events/README.md) · [Overview](../../README.md) · Next: [5. Candidacy →](../5-candidacy/README.md)

| | |
|---|---|
| **Responsibility** | Route letters through offices using templates, record every action, enforce deadlines, and produce an approved PDF that anyone can verify |
| **Server module** | `letters` |
| **Depends on** | [1. Identity and Access](../1-identity-access/README.md) (signatories), [2. Organizations](../2-organizations/README.md) (accredited org) |
| **Used by** | [3. Events](../3-events/README.md): an event is approved only when its proposal letter is approved |

---

## Features
| Feature | What it covers |
|---|---|
| [Letter lifecycle](letter-lifecycle.md) | Letter types, tracking numbers, statuses, versions, live status |
| [Routing](routing.md) | Templates and conditions that build a route, frozen on submit |
| [Approval at one step](approvals.md) | Signatory actions through the `act_on_letter` RPC |
| [Deadlines and escalation](deadlines-and-escalation.md) | Working-day deadlines, overdue flags, escalation to the OSA head |
| [Approval stamp and verification](approval-stamp.md) | Stamped final PDF and the public verify page |

### Other features
- **Simple log** of letters the org receives or sends outside the system (`org_letter_log`).

## Data
| Table | Key columns |
|---|---|
| `letter_types` | id, name, requires_event |
| `routing_templates` | letter_type_id, org_level, steps (office_id, order) |
| `routing_conditions` | template_id, condition (json), office_id, insert_after |
| `offices` | id, name, code (OSA, DEAN-CICS, CD, FIN…), department_id (null = campus-wide), active |
| `office_signatories` | office_id, user_id, starts_at, ends_at. A matching `user_roles` row (role `signatory`, scope office) is created with it. |
| `letters` | id, tracking_no, org_id, type_id, status, current_step, current_version, submitted_by |
| `letter_versions` | letter_id, version, file_path, sha256 |
| `letter_route_steps` | letter_id, order, office_id, arrived_at, acted_at, overdue_at, escalated_at |
| `letter_actions` | letter_id, step, actor_id, action, remarks, at. **Append-only.** |
| `org_letter_log` | The simple incoming and outgoing log |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| No skipping steps | `act_on_letter` acts only on `current_step`, and the actor must be a signatory of that step's office |
| Conflict of interest | `act_on_letter` rejects the action if the actor is an officer of the letter's org |
| History cannot be changed | `letter_actions` allows inserts only; no update or delete grants |
| A proposal is blocked while the org has overdue event reports | Submit service check (see [3. Events](../3-events/README.md)) |
| Only accredited orgs can submit | `requireActiveOrg` |
| An absent signatory is never bypassed | No reassignment feature; escalation alerts the OSA head instead |

## Open items
- The base route for each letter type and org level.
- The budget threshold ₱X that adds Finance.
- What counts as off-campus.
