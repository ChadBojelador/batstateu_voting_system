# Data Retention and Privacy
[← Overview](README.md) · Related: [scale-and-security.md](scale-and-security.md)

> **Status: proposed.** The periods below are a starting point and must be confirmed with OSA and the university's Data Protection Officer (see [roadmap open decision #8](roadmap.md#open-decisions)). The platform processes personal data under the Data Privacy Act of 2012 (RA 10173).

---

## Principles
- **Collect only what is needed.** Student data comes from the Student API; the platform stores only the fields listed in [student-api-interface.md](specs/student-api-interface.md).
- **Purpose-bound.** Data collected for elections is used only for elections; COG grades are used only for the candidacy review.
- **Consent and notice** at first sign-in, recorded in `users.consent_at`.
- **Records that prove a decision are kept; working data is deleted.**

## Retention schedule
| Data | Kept for | Then |
|---|---|---|
| `otp_codes`, `voting_sessions` | 1 day after expiry | Deleted |
| `student_snapshots` used by no decision | 30 days | Deleted |
| `student_snapshots` referenced by `coc_rule_results` | Same as the application | Deleted with it |
| `notifications` | 1 year | Deleted |
| Certificates of Grades (`coc-documents` bucket) | Until the election's term ends, or 1 year after the election, whichever is later | File deleted; `coc_documents` keeps the hash and a "purged" flag |
| Other COC data, reviews, protests, appeals | 5 school years | Archived, then deleted |
| `voter_participation` | Until results are certified + the protest/appeal period | Reduced to turnout totals, then deleted |
| `ballots`, `ballot_choices` | 5 school years after the election | Deleted (published results and their hash stay) |
| `election_results`, certifications, admin actions | Permanent | Historical record |
| Letters, versions, actions | 5 school years | Archived |
| `event_attendance` | 5 school years | Deleted |
| Event photos | 5 school years | Archived |
| `org_officers`, `org_accreditations` | Permanent | Needed for officer history and the "officer first" rule |
| `audit_log` | 5 school years | Archived to cold storage |
| Users who graduated or left | Account deactivated 1 year after graduation | Personal fields cleared except name and SR-Code on permanent records |

The weekly retention job applies this schedule (see [background jobs](systems/shared-platform/background-jobs.md)).

## Data subject requests
| Request | How it's handled |
|---|---|
| Access ("what do you have on me?") | OSA exports the user's records as JSON; ballots are excluded because they can't be linked to anyone |
| Correction | Student data is corrected at the source (the registrar); the next sync updates it |
| Deletion | Allowed for working data; refused for records the university must keep (officer history, election results, audit log), with the reason given |

## Backups
- Daily encrypted backups, kept for 30 days; point-in-time recovery for 7 days.
- Restored copies used for testing are anonymized first (names, emails and SR-Codes replaced).
- A restore drill happens before every campus-wide election day.

## Breach response
- The DPO is notified as soon as a breach is suspected. Under NPC rules, the National Privacy Commission and the affected students must be notified within 72 hours when the breach involves sensitive personal information (grades count) and is likely to cause serious harm.
- The audit log and storage access logs are the first evidence sources.
