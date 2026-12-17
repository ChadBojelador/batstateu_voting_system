# Error Codes
[← Overview](../README.md) · Related: [api.md](api.md)

Every error response has this shape:
```json
{ "error": { "code": "SLOT_CLOSED", "message": "Your department's voting slot opens at 10:00.", "details": { "opens_at": "2027-02-10T10:00:00+08:00" } } }
```
- `code` is stable and is what the client checks. `message` is for people and can change.
- `details` is optional and never contains secrets, other users' data or ballot choices.
- RPCs raise Postgres exceptions with `errcode = 'P0001'` and the code as the message (for example `raise exception 'ALREADY_VOTED'`). The `errorHandler` maps them to the codes below.

## General
| Code | HTTP | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Request body or params fail the validator; `details.fields` lists them |
| `UNAUTHENTICATED` | 401 | Missing or invalid session |
| `NOT_VERIFIED` | 403 | User not found in the Student API |
| `NOT_ENROLLED` | 403 | Student API says the user is not currently enrolled |
| `CONSENT_REQUIRED` | 403 | Privacy consent not yet given |
| `FORBIDDEN` | 403 | Missing role or wrong scope |
| `RECENT_AUTH_REQUIRED` | 403 | Needs a sign-in within the last 15 minutes |
| `CONFLICT_OF_INTEREST` | 403 | The actor is an officer of the org or a candidate in the election |
| `NOT_FOUND` | 404 | Not found, or the user may not know it exists |
| `INVALID_STATE` | 409 | The action is not allowed in the entity's current status; `details.status` |
| `RATE_LIMITED` | 429 | Too many requests; `details.retry_after_s` |
| `UPSTREAM_UNAVAILABLE` | 503 | Student API or email provider is down |
| `INTERNAL` | 500 | Anything unexpected. The message is generic; the details go to error tracking |

## Identity and OTP
| Code | HTTP | When |
|---|---|---|
| `DOMAIN_NOT_ALLOWED` | 403 | Email is not `@g.batstate-u.edu.ph` |
| `OTP_REQUIRED` | 403 | The route needs a recently verified OTP for this purpose |
| `OTP_INVALID` | 400 | Wrong code; `details.attempts_left` |
| `OTP_EXPIRED` | 400 | Code older than 5 minutes |
| `OTP_ATTEMPTS_EXCEEDED` | 429 | 5 wrong attempts; request a new code |
| `OTP_SEND_LIMIT` | 429 | More than 3 codes in 15 minutes |

## Organizations
| Code | HTTP | When |
|---|---|---|
| `ORG_NOT_ACTIVE` | 403 | Org is not Accredited or on Probation |
| `AFFILIATION_MISMATCH` | 403 | Student is not in the org's department or program |
| `ALREADY_MEMBER` | 409 | Join request for an org the student already belongs to |
| `SEAT_OCCUPIED` | 409 | A single-seat post already has an active holder for those dates |

## Events
| Code | HTTP | When |
|---|---|---|
| `EVENT_NOT_ONGOING` | 409 | Check-in outside the event's Ongoing status |
| `QR_INVALID` | 400 | Bad MAC or malformed token |
| `QR_EXPIRED` | 400 | Token window outside ±1 |
| `ALREADY_CHECKED_IN` | 409 | Student already checked in to this event |
| `MISSING_REQUIRED_FIELDS` | 400 | A type flag's required field is missing (venue, consent forms, budget…); `details.fields` |

## Letters
| Code | HTTP | When |
|---|---|---|
| `OVERDUE_REPORT_BLOCK` | 409 | Org has an event with an overdue report and tries to submit a proposal |
| `NOT_CURRENT_STEP` | 409 | Signatory acts on a step that isn't the current one |
| `NOT_SIGNATORY_FOR_STEP` | 403 | Actor doesn't sign for the current step's office |
| `REMARKS_REQUIRED` | 400 | Return or reject without remarks |
| `LETTER_NOT_FOUND_FOR_VERIFY` | 404 | Public verify page: unknown tracking number |

## Candidacy
| Code | HTTP | When |
|---|---|---|
| `FILING_CLOSED` | 409 | Outside the filing window |
| `RULES_NOT_MET` | 409 | An automatic rule fails; `details.results` lists each rule |
| `ALREADY_APPLIED` | 409 | Already has an application in this election |
| `DOCUMENT_REQUIRED` | 400 | A required document (COG) is missing |
| `PARTY_LIST_FULL` | 409 | Party list already has as many members as seats |
| `TWO_PERSON_REQUIRED` | 409 | A second, different COMELEC member must approve |
| `OVERRIDE_REASON_REQUIRED` | 400 | Override without a written reason |
| `PROTEST_WINDOW_CLOSED` | 409 | Protest filed after the deadline |
| `APPEAL_ALREADY_FILED` | 409 | A second appeal for the same application |
| `CAMPAIGN_FROZEN` | 409 | Candidate or party list update after Locked |

## Elections and Voting
| Code | HTTP | When |
|---|---|---|
| `NOT_ON_VOTER_LIST` | 403 | Student isn't in `election_voters` |
| `SLOT_NOT_OPEN` | 409 | Outside the student's slot and the catch-up window; `details.opens_at` |
| `ELECTION_NOT_VOTING` | 409 | Election is not in Voting |
| `VOTING_SESSION_INVALID` | 403 | Session missing, expired or already used; request a new OTP |
| `ALREADY_VOTED` | 409 | Participation exists and the nonce doesn't match; `details.voted_at` (no receipt) |
| `OVER_VOTE` | 400 | More choices than seats; `details.position_id` |
| `INVALID_CHOICE` | 400 | Candidate not on this position's ballot, or Yes/No on a normal position |
| `TALLY_NOT_ALLOWED` | 409 | Tally requested before Closed |
| `ALREADY_CERTIFIED_BY_YOU` | 409 | The same member tries to certify twice |
| `OSA_APPROVAL_REQUIRED` | 409 | Setup change after filing opens without OSA approval |
| `RECEIPT_NOT_FOUND` | 404 | Public verify page: unknown receipt |
