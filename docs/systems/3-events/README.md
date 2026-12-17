# System 3: Events
[← 2. Organizations](../2-organizations/README.md) · [Overview](../../README.md) · Next: [4. Letter Tracking →](../4-letter-tracking/README.md)

| | |
|---|---|
| **Responsibility** | Event proposals linked to letters, typed requirements, QR attendance and post-event compliance |
| **Server module** | `events` |
| **Depends on** | [2. Organizations](../2-organizations/README.md) (accredited org, officers), [4. Letter Tracking](../4-letter-tracking/README.md) (proposal approval) |
| **Used by** | [4. Letter Tracking](../4-letter-tracking/README.md): overdue reports block new proposals |

---

## Features
| Feature | What it covers |
|---|---|
| [Event lifecycle](event-lifecycle.md) | Creating an event and how its proposal letter moves it to the calendar |
| [Event types and routing conditions](event-types.md) | Type flags, the offices they add to the proposal route, required fields |
| [QR attendance](attendance.md) | Rotating personal QR check-in with a manual SR-Code fallback |
| [Post-event compliance](post-event-compliance.md) | Report deadline, report contents, and the block on new proposals |

## Data
| Table | Key columns |
|---|---|
| `events` | id, org_id, title, starts_at, ends_at, venue, type_flags[], status, proposal_letter_id, report_due_at |
| `event_attendance` | event_id, user_id, method (qr / manual), scanned_by, scanned_at. Unique on (event_id, user_id). |
| `event_reports` | event_id, narrative, photo_files[], submitted_at |
| `event_surveys`, `event_survey_responses` | The evaluation form and its answers |

## Guardrails
| Guardrail | Enforced by |
|---|---|
| An event reaches the calendar only when its proposal letter is approved | The event status changes only through the letter approval hook |
| An org with an overdue report cannot submit new proposals | Submit check in the `letters` service: the org has no event with `status = 'overdue'` |
| QR codes cannot be reused or screenshotted | Rotating signed token with short validity; one check-in per student |
| Only accredited orgs can hold events | `requireActiveOrg` |

## Open items
- The deadline N (days after the event) for post-event reports.
- Whether events with fees need a liquidation report for Finance.
