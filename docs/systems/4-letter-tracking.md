# System 4: Letter Tracking
[← 3. Events](3-events.md) · [Overview](../README.md) · Next: [5. Candidacy →](5-candidacy.md)

| | |
|---|---|
| **Responsibility** | Route letters through offices using templates, record every action, enforce deadlines, and produce an approved PDF that anyone can verify |
| **Server module** | `letters` |
| **Depends on** | [1. Identity and Access](1-identity-access.md) (signatories), [2. Organizations](2-organizations.md) (accredited org) |
| **Used by** | [3. Events](3-events.md): an event is approved only when its proposal letter is approved |

---

## Letter lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: officer submits (tracking no. assigned)
    Submitted --> InReview: routed to step 1
    InReview --> InReview: step approved → next step
    InReview --> Returned: signatory returns with remarks
    Returned --> InReview: resubmitted as new version (restarts at step 1)
    InReview --> Rejected: signatory rejects
    InReview --> Approved: last step approved
    Approved --> [*]
    Rejected --> [*]
```

## How a route is built
```mermaid
flowchart LR
    T[Routing template<br/>by letter type + org level] --> B[Base chain<br/>Adviser → OSA → Dean]
    C{Conditions} -->|budget > ₱X| F[+ Finance]
    C -->|off-campus / overnight| D[+ Campus Director]
    C -->|on-campus venue| V[+ Venue office]
    B --> R[Resolved route<br/>frozen on submit]
    F --> R
    D --> R
    V --> R
```
- The route is **resolved and frozen** when the letter is submitted and stored in `letter_route_steps`. Later edits to a template never affect letters already in progress.
- Officers cannot change the route.

## Approval at one step
```mermaid
sequenceDiagram
    actor O as Officer
    actor S as Signatory
    participant A as API
    participant DB as Postgres
    participant Q as Job worker
    O->>A: submit letter + PDF
    A->>DB: create letter, version 1, resolve route, tracking no.
    A->>Q: notify step-1 office
    S->>A: POST /letters/:id/actions {approve | return | reject, remarks}
    A->>DB: rpc act_on_letter(...)
    Note over DB: checks: actor signs for current step's office,<br/>actor is not an officer of the org,<br/>letter is InReview → append letter_actions,<br/>advance / return / reject
    alt last step approved
        A->>Q: build stamped PDF + notify officer
    else returned
        A->>Q: notify officer with remarks
    end
```

## Deadlines and escalation
```mermaid
flowchart LR
    A[Arrives at office] -->|3 working days| B[Overdue flag on OSA dashboard<br/>+ daily reminder to signatory]
    B -->|7 working days| C[Escalate: alert OSA head]
    C --> D[Still waits for the same signatory<br/>no substitutes, no reassignment]
```
Working days are counted using the `academic_calendar` table, which excludes weekends and holidays. A job checks deadlines every hour.

## Approval stamp and verification
When the last step is approved, the job worker builds the final PDF:
- the original PDF,
- an **approval page** listing every signatory with name, office and timestamp,
- a **QR code** pointing to `/verify/letter/:trackingNo`, a public page that confirms the letter is genuine and approved and shows the file's hash.

## Features
- **Letter types**: activity proposal, venue request, budget request, excuse letter, general letter.
- **Tracking numbers** such as `ORG-2026-0001`.
- **Live status**: "Currently at: Dean's Office, day 2", plus the full timeline of actions with remarks.
- **Versions**: a returned letter is resubmitted as v2, v3 and so on. Earlier versions are kept.
- **Simple log** of letters the org receives or sends outside the system.

## Data
| Table | Key columns |
|---|---|
| `letter_types` | id, name, requires_event |
| `routing_templates` | letter_type_id, org_level, steps (office_id, order) |
| `routing_conditions` | template_id, condition (json), office_id, insert_after |
| `offices`, `office_signatories` | The office and the users who sign for it |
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
| A proposal is blocked while the org has overdue event reports | Submit service check (see [3. Events](3-events.md)) |
| Only accredited orgs can submit | `requireActiveOrg` |
| An absent signatory is never bypassed | No reassignment feature; escalation alerts the OSA head instead |

## Open items
- The base route for each letter type and org level.
- The budget threshold ₱X that adds Finance.
- What counts as off-campus.
