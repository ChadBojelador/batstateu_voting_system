# Permissions
[← Overview](../README.md) · Related: [api.md](api.md) · [database-schema.md](database-schema.md)

> Every check runs on the server. RLS policies mirror this table as a second layer of defense.

---

## Roles and scopes
| Role | `scope_type` | `scope_id` | Granted by |
|---|---|---|---|
| Student | — (implicit) | — | Any verified user whose Student API record is `enrolled` |
| `officer` | `org` | org id | Orgs service on officer turnover or appointment |
| `adviser` | `org` | org id | OSA Admin |
| `signatory` | `office` | office id | OSA Admin (with an `office_signatories` row) |
| `comelec` | `election` | election id | OSA Admin (campus-wide) or the org's adviser + OSA confirmation (org elections) |
| `osa_admin` | `campus` | null | Super Admin |
| `student_council` | `campus` | null | OSA Admin |
| `super_admin` | `system` | null | Another Super Admin (at least 2 must exist) |

A role row is active when `starts_at <= now()` and (`ends_at` is null or later than now).

## Gates
These are middleware checks, applied per route:

| Gate | Meaning |
|---|---|
| `auth` | A valid Supabase session |
| `verified` | `users.verified = true` (found in the Student API) |
| `enrolled` | The latest snapshot says `enrolled` |
| `recentAuth` | Signed in within the last 15 minutes |
| `otp:<purpose>` | An OTP for that purpose was verified recently ([OTP](../systems/1-identity-access/otp.md)) |
| `votingSession` | A valid, unused voting session for this election |
| `activeOrg` | The org is Accredited or on Probation |
| `notConflicted` | The actor is not an officer of the org involved, and not a candidate in the election involved |

## Permission matrix
✅ = allowed within the role's scope. Gates in the last column apply on top of the role.

### 1. Identity and Access
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| Sign in, view own profile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Give privacy consent | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Assign `osa_admin`, `super_admin` | | | | | | | | ✅ | `recentAuth`, `otp:admin_login` |
| Assign `signatory`, `adviser`, `student_council`, campus `comelec` | | | | | | ✅ | | ✅ | `recentAuth` |
| Manage departments, programs, settings | | | | | | | | ✅ | `recentAuth` |

### 2. Organizations
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| View org list and public profiles | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Apply for or renew accreditation | | ✅ | ✅ | | | | | | `verified` |
| Decide accreditation, set probation or inactive | | | | | | ✅ | | | `recentAuth` |
| Edit org profile | | ✅ | ✅ | | | ✅ | | | `activeOrg` |
| Request to join an org | ✅ | | | | | | | | `enrolled`, affiliation match |
| Approve members, bulk-add by SR-Code | | ✅ | ✅ | | | | | | `activeOrg` |
| Confirm officer turnover, appoint officers | | | ✅ | | | ✅ | | | `recentAuth` |
| Post announcement to members | | ✅ | ✅ | | | | | | `activeOrg` |
| Approve campus-wide announcement | | | | | | ✅ | | | |

### 3. Events
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| View public calendar | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Create and edit an event draft | | ✅ | | | | | | | `activeOrg` |
| Scan attendance, manual SR-Code check-in | | ✅ | | | | | | | event Ongoing |
| Show "My QR", answer the event survey | ✅ | ✅ | | | | | | | `verified` |
| Submit post-event report | | ✅ | | | | | | | |
| View reports, compliance | | ✅ | ✅ | | | ✅ | | | |

### 4. Letter Tracking
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| Create, submit, resubmit a letter | | ✅ | | | | | | | `activeOrg`, no overdue report (proposals) |
| View the org's letters and timeline | | ✅ | ✅ | | | ✅ | | | |
| Approve, return, reject at the current step | | | ✅ (adviser step) | ✅ (own office) | | ✅ (OSA step) | | | `recentAuth`, `notConflicted` |
| View the inbox for an office | | | ✅ | ✅ | | ✅ | | | |
| Manage routing templates, conditions, offices | | | | | | ✅ | | | `recentAuth` |
| Verify a letter (public page) | anyone, no sign-in | | | | | | | | |

### 5. Candidacy
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| Pre-check, save a draft | ✅ | | | | | | | | `verified` |
| Submit a COC | ✅ | | | | | | | | `enrolled`, `otp:coc_submit`, filing window |
| Withdraw own application | ✅ | | | | | | | | before Locked |
| Set filing period, positions, rules | | | | | ✅ | | | | before filing opens, or with OSA approval |
| Review, return, disqualify, override | | | | | ✅ | | | | `recentAuth`, `notConflicted` |
| Register or accredit a party list | ✅ (as head) | | | | ✅ (accredit) | | | | |
| File a protest | ✅ | | | | | | | | `verified`, protest window |
| Rule on a protest | | | | | ✅ | | | | `recentAuth`, `notConflicted` |
| File an appeal (once) | ✅ (own application) | | | | | | | | |
| Decide an appeal | | | | | | ✅ | | | `recentAuth` |
| Record or lift a sanction | | | | | | ✅ | | | `recentAuth` |

### 6. Elections and Voting
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| View the election schedule | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Create an election | | | ✅ (org) | | | ✅ | | | `recentAuth` |
| Appoint COMELEC | | | ✅ (org, OSA confirms) | | | ✅ | | | `recentAuth` |
| Configure positions, slots; lock | | | | | ✅ | | | | `recentAuth` |
| Approve a setup change after filing opens | | | | | | ✅ | | | `recentAuth` |
| Add a voter after lock (with reason) | | | | | ✅ | | | | `recentAuth` |
| Request a vote OTP, open a voting session, cast | ✅ | | | | | | | | in `election_voters`, slot open, `recentAuth`, `votingSession` (cast) |
| View live turnout | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Run the tally | | | | | ✅ | | | | election Closed |
| Certify results | | | | | ✅ | ✅ (countersign, campus-wide) | | | `recentAuth`, `otp:admin_login`, `notConflicted` |
| Publish results | | | | | ✅ | ✅ | | | Certified |
| Verify a ballot receipt (public page) | anyone, no sign-in | | | | | | | | |

### Shared platform
| Action | Student | Officer | Adviser | Signatory | COMELEC | OSA | Council | Super | Gates |
|---|---|---|---|---|---|---|---|---|---|
| Read own notifications, set preferences | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `auth` |
| Read the audit log | | | | | ✅ (own election) | ✅ | | ✅ | |
| Manage academic terms and calendar | | | | | | ✅ | | ✅ | |
