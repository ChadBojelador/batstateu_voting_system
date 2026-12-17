# API
[← Overview](../README.md) · Related: [permissions.md](permissions.md) · [error-codes.md](error-codes.md) · [database-schema.md](database-schema.md)

> **Status: draft.** Shapes are the contract between `client/` and `server/`. Change this file in the same commit as the route.

---

## Conventions
- Base path `/api/v1`. JSON in and out; timestamps are ISO 8601 with offset; IDs are UUIDs.
- Auth: `Authorization: Bearer <supabase access token>`. Public routes are marked **public**.
- Lists: `?limit=` (default 25, max 100) and `?cursor=`; response `{ items: [...], next_cursor }`.
- Errors: `{ error: { code, message, details? } }`, see [error-codes.md](error-codes.md).
- Writes that create something accept an `Idempotency-Key` header (except voting, which uses its own nonce).
- **Gates** refer to [permissions.md](permissions.md#gates). Each module validates bodies in `*.validators.js`.
- Rate limits: default 120 req/min per user; tighter limits are listed per route.

## 1. Identity and Access (`auth`, `directory`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/me` | `auth` | → `{ user, roles: [{ role, scope_type, scope_id, scope_name }], verified, enrolled, consent_required }` |
| POST | `/me/consent` | `auth` | `{ version }` → `204` |
| POST | `/otp` | `auth`; 3 per 15 min | `{ purpose: 'coc_submit'\|'admin_login', scope_id? }` → `{ expires_at }` |
| POST | `/otp/verify` | `auth`; 10/min | `{ purpose, code, scope_id? }` → `{ verified_until }` |
| GET | `/me/qr-secret` | `verified` | → `{ qr_secret }` (base64url) |
| POST | `/me/qr-secret/rotate` | `verified` | → `{ qr_secret }` |
| GET | `/roles` | OSA, Super | `?user_id&role&scope_id` → list |
| POST | `/roles` | OSA, Super; `recentAuth` | `{ user_id, role, scope_type, scope_id, ends_at? }` → role |
| DELETE | `/roles/:id` | OSA, Super; `recentAuth` | → `204` (sets `ends_at`, never deletes) |
| GET | `/directory/departments` | `auth` | → departments with programs |

Vote OTPs use `/elections/:id/otp` (below) because they are checked against the voter list.

## 2. Organizations (`orgs`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/orgs` | `auth` | `?category&status&q` → list |
| POST | `/orgs` | `verified` | `{ name, category, affiliation_type, department_id?, program_id?, adviser_email }` → org (status `applied`) |
| GET | `/orgs/:id` | `auth` | → org with current officers |
| PATCH | `/orgs/:id` | Officer, Adviser, OSA; `activeOrg` | `{ description?, logo_file_id?, ... }` → org |
| POST | `/orgs/:id/accreditations` | Officer, Adviser | `{ academic_term_id, document_file_ids }` → accreditation |
| POST | `/orgs/:id/accreditations/:accId/decision` | OSA; `recentAuth` | `{ decision: 'accredit'\|'return', remarks? }` → accreditation |
| POST | `/orgs/:id/status` | OSA; `recentAuth` | `{ status: 'probation'\|'accredited'\|'inactive', reason }` → org |
| GET | `/orgs/:id/members` | Officer, Adviser, OSA | `?status` → list |
| POST | `/orgs/:id/members` | Student (join) | `{}` → membership (`pending`) |
| POST | `/orgs/:id/members/bulk` | Officer, Adviser | `{ sr_codes: [] }` → `{ added: [], rejected: [{ sr_code, code }] }` |
| PATCH | `/orgs/:id/members/:userId` | Officer, Adviser | `{ status: 'active'\|'rejected'\|'removed' }` → membership |
| GET | `/orgs/:id/officers` | `auth` | `?include_history=true` → list |
| POST | `/orgs/:id/officers` | Adviser, OSA; `recentAuth` | `{ user_id, post, term_start, term_end?, is_single_seat }` → officer (appointment) |
| POST | `/orgs/:id/turnover/:electionId/confirm` | Adviser, OSA; `recentAuth` | `{}` → new officers |
| GET, POST | `/orgs/:id/announcements` | members read; Officer, Adviser write | `{ title, body, audience }` → announcement |
| POST | `/announcements/:id/approve` | OSA | → announcement |

## 3. Events (`events`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/events` | `auth` | `?from&to&org_id` → approved events (public calendar) |
| GET | `/orgs/:id/events` | Officer, Adviser, OSA | `?status` → all statuses |
| POST | `/orgs/:id/events` | Officer; `activeOrg` | `{ title, starts_at, ends_at, type_flags, venue?, platform_link?, description?, poster_file_id?, budget? }` → event (`draft`) |
| PATCH | `/events/:id` | Officer; status `draft` | partial event → event |
| POST | `/events/:id/proposal` | Officer | `{ file_id }` → letter (creates and submits the Activity Proposal) |
| POST | `/events/:id/attendance` | Officer of the org; 60/min | `{ token }` or `{ sr_code }` → `{ user: { full_name, photo_url }, method }` |
| GET | `/events/:id/attendance` | Officer, Adviser, OSA | → list, CSV with `?format=csv` |
| POST | `/events/:id/report` | Officer; status `awaiting_report`/`overdue` | `{ narrative, photo_file_ids }` → report |
| GET, POST | `/events/:id/survey` | attendees answer | `{ answers }` → `204` |

## 4. Letter Tracking (`letters`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/orgs/:id/letters` | Officer, Adviser, OSA | `?status` → list with `current_office`, `days_at_step` |
| POST | `/orgs/:id/letters` | Officer; `activeOrg` | `{ type_id, subject, budget?, event_id?, file_id }` → letter (`draft`) |
| POST | `/letters/:id/submit` | Officer | `{}` → letter with resolved route and `tracking_no` |
| POST | `/letters/:id/versions` | Officer; status `returned` | `{ file_id }` → letter (new version, back to step 1) |
| GET | `/letters/:id` | Officer, route signatories, OSA | → letter, versions, route steps, actions |
| GET | `/inbox` | Signatory, Adviser, OSA | `?office_id&overdue=true` → letters at the actor's step |
| POST | `/letters/:id/actions` | current-step signatory; `recentAuth`, `notConflicted` | `{ action: 'approve'\|'return'\|'reject', remarks? }` → letter |
| GET, POST, PATCH | `/routing-templates`, `/routing-conditions`, `/offices`, `/offices/:id/signatories` | OSA; `recentAuth` for writes | admin CRUD |
| GET | `/verify/letter/:trackingNo` | **public** | → `{ tracking_no, org, type, status, approved_at, signatories: [{ name, office, at }], sha256 }` |
| GET, POST | `/orgs/:id/letter-log` | Officer | `{ direction, counterpart, subject, dated, file_id? }` |

## 5. Candidacy (`candidacy`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/elections/:id/filing` | `auth` | → filing period, positions, rules, required docs |
| PUT | `/elections/:id/filing` | COMELEC; `recentAuth` | `{ opens_at, closes_at, compliance_deadline, protest_deadline }` |
| PUT | `/positions/:id/requirements` | COMELEC; `recentAuth` | `{ rules: [{ rule, params, mode }], required_documents: [] }` |
| POST | `/coc/precheck` | `verified`; 10/min | `{ election_id, position_id }` → `{ results: [{ rule, passed, mode, reason }] }` |
| POST | `/coc` | `verified` | `{ election_id, position_id }` → application (`draft`) |
| PATCH | `/coc/:id` | applicant; status `draft`/`for_compliance` | `{ platform?, bio?, photo_file_id?, party_list_id? }` |
| POST | `/coc/:id/documents` | applicant | `{ doc_type, file_id }` → document |
| POST | `/coc/:id/submit` | applicant; `enrolled`, `otp:coc_submit` | `{ declaration_accepted: true }` → application (`submitted`) via `submit_coc` |
| POST | `/coc/:id/withdraw` | applicant; before Locked | `{ reason }` → application |
| GET | `/elections/:id/coc` | COMELEC | `?position_id&status` → review queue |
| GET | `/coc/:id` | applicant, COMELEC, OSA | → application, rule results, reviews (COG via signed URL, access logged) |
| POST | `/coc/:id/reviews` | COMELEC; `recentAuth`, `notConflicted` | `{ decision, remarks?, manual_results: [{ rule, passed }], overrides?: [{ rule, reason }] }` → application via `review_coc` |
| GET, POST | `/elections/:id/party-lists` | students create; COMELEC accredits | `{ name }` → party list |
| POST | `/party-lists/:id/accredit` | COMELEC | → party list |
| POST | `/party-lists/:id/members/:applicationId/confirm` | party list head | → member |
| POST | `/elections/:id/protests` | `verified`; protest window | `{ target_application_id, grounds, evidence_file_ids }` → protest |
| POST | `/protests/:id/decision` | COMELEC; `recentAuth`, `notConflicted` | `{ decision: 'dismissed'\|'upheld', reason }` |
| POST | `/coc/:id/appeal` | applicant; once | `{ grounds, evidence_file_ids }` → appeal |
| POST | `/appeals/:id/decision` | OSA; `recentAuth` | `{ decision: 'granted'\|'upheld', reason }` |
| GET, POST, PATCH | `/sanctions` | OSA; `recentAuth` for writes | `{ user_id, case_ref, description, starts_at, ends_at? }` |
| GET | `/elections/:id/candidates` | `auth` | → official candidate list |

## 6. Elections (`elections`) and Voting (`voting`)
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| GET | `/elections` | `auth` | `?status&mine=true` → list (with my slot and whether I voted) |
| POST | `/elections` | OSA (campus), Adviser (org); `recentAuth` | `{ org_id, is_campus_wide, title, term_start, term_end }` → election |
| GET | `/elections/:id` | `auth` | → election, positions, slots, schedule |
| PATCH | `/elections/:id` | COMELEC; `recentAuth` | partial; after Filing requires OSA approval → `{ admin_action_id, pending: true }` |
| POST | `/elections/:id/comelec` | OSA, Adviser; `recentAuth` | `{ user_ids }` |
| PUT | `/elections/:id/positions` | COMELEC | `{ positions: [{ name, seats, order }] }` |
| PUT | `/elections/:id/slots` | COMELEC | `{ slots: [{ department_id\|null, opens_at, closes_at }] }` |
| POST | `/elections/:id/transition` | COMELEC (OSA for `pending_osa`); `recentAuth` | `{ to: 'filing'\|'campaign'\|'locked' }` |
| POST | `/elections/:id/voters` | COMELEC; `recentAuth`; after Locked | `{ user_id, reason }` |
| POST | `/admin-actions/:id/approve` | OSA; `recentAuth` | → action |
| POST | `/elections/:id/otp` | Student; on voter list, slot open; 3 per 15 min | `{}` → `{ expires_at }` |
| POST | `/elections/:id/voting-session` | Student; `recentAuth`; 10/min | `{ otp }` → `{ session_token, expires_at }` |
| GET | `/elections/:id/ballot` | Student with a session | → cached ballot payload (`ETag`, CDN-cacheable without user data) |
| POST | `/elections/:id/ballots` | Student; `votingSession`; 5/min | `{ session_token, receipt_nonce, choices: [{ position_id, candidate_ids: [] } \| { position_id, yes_no }] }` → `{ receipt_code }` via `cast_ballot` |
| GET | `/elections/:id/turnout` | `auth` | → `{ total, eligible, by_department: [] }` (also pushed over Realtime) |
| POST | `/elections/:id/tally` | COMELEC; Closed | → draft results via `tally_election` |
| POST | `/elections/:id/certify` | COMELEC, OSA; `recentAuth`, `otp:admin_login` | `{ tie_breaks?: [{ position_id, winner_id, reason }] }` → certifications via `certify_election` |
| POST | `/elections/:id/publish` | COMELEC, OSA; Certified | → results with PDF and `sha256` |
| GET | `/elections/:id/results` | **public** after Published | → results |
| GET | `/verify/ballot/:receipt` | **public**; 30/min per IP | → `{ counted: true, election_title, cast_at_rounded }` |

## Shared
| Method | Path | Who / gates | Body → Response |
|---|---|---|---|
| POST | `/files` | `auth`; 20/min | `{ bucket, mime_type, size_bytes, sha256 }` → `{ file_id, upload_url }` (signed upload) |
| GET | `/files/:id/url` | per bucket rules | → `{ url, expires_at }` (60 s; COG access is logged) |
| GET | `/notifications` | `auth` | `?unread=true` → list |
| POST | `/notifications/read` | `auth` | `{ ids }` or `{ all: true }` |
| GET, PUT | `/me/notification-preferences` | `auth` | `{ type, email_enabled }[]` |
| GET | `/audit-log` | OSA, Super, COMELEC (own election) | `?entity&entity_id&actor_id&from&to` |
| GET, POST, PATCH | `/academic-terms`, `/academic-calendar` | OSA, Super | admin CRUD |
| GET | `/health` | **public** | → `{ ok, db, queue }` |
