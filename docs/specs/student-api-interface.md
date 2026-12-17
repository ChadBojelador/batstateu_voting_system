# Student API Interface
[← Overview](../README.md) · Related: [Student directory](../systems/1-identity-access/student-directory.md)

> The University Student API contract is still an **open decision** ([roadmap #1](../roadmap.md#open-decisions)). This doc defines the **internal interface** the app codes against, so development can start with a fake. When the real contract arrives, only a new adapter is written.

---

## Design
```mermaid
flowchart LR
    S[Services: auth, orgs,<br/>candidacy, elections] --> D[directory module<br/>StudentDirectory interface]
    D --> C[(student_snapshots<br/>cache)]
    D --> P{Adapter}
    P -->|dev, test, CI| F[FakeStudentDirectory<br/>JSON fixtures]
    P -->|staging, prod| R[UniversityStudentApi<br/>HTTP adapter]
```
- No service calls the Student API directly. Everything goes through `directory`.
- The adapter is picked by `STUDENT_API_MODE=fake|http` (see [development.md](../development.md#environment-variables)).

## Interface
```js
/**
 * @typedef {Object} StudentRecord
 * @property {string} srCode            e.g. "21-00001"
 * @property {string} email             university email
 * @property {string} fullName
 * @property {string} departmentCode    matches departments.code
 * @property {string} programCode       matches programs.code
 * @property {number} yearLevel         1–6
 * @property {'enrolled'|'on_leave'|'dropped'|'graduated'|'not_enrolled'} enrollmentStatus
 * @property {string|null} expectedGraduation  ISO date, or null if the API doesn't provide it
 */

// server/src/modules/directory/directory.port.js
export const StudentDirectory = {
  /** @returns {Promise<StudentRecord|null>} null = not found (user stays unverified) */
  async findByEmail(email, { fresh = false } = {}) {},
  /** @returns {Promise<StudentRecord|null>} */
  async findBySrCode(srCode, { fresh = false } = {}) {},
  /** Bulk lookup for building a voter list or bulk-adding members. Max 500 per call. */
  async findManyBySrCode(srCodes) {},
  /** All enrolled students in a department or program, for voter lists. Async iterator, paged. */
  async *listEnrolled({ departmentCode, programCode }) {},
  /** @returns {Promise<{departments: {code,name}[], programs: {code,name,departmentCode}[]}>} */
  async listDepartmentsAndPrograms() {},
};
```

## Caching rules
| Call | Cache |
|---|---|
| Sign-in (`findByEmail`) | Use a snapshot younger than 24 h; otherwise fetch |
| COC pre-check, submit, approval | Always `fresh: true` |
| Joining a department or program org | Snapshot younger than 24 h |
| Voter list build at lock | Fresh, in bulk, before Locked (never during voting) |

Every fetch writes a `student_snapshots` row. Eligibility results store the snapshot they used.

## Failure behavior
| Situation | Behavior |
|---|---|
| API down at sign-in | Use the last snapshot if one exists; otherwise sign-in works but the user stays unverified |
| API down during COC filing | Pre-check and submit return `UPSTREAM_UNAVAILABLE`; COMELEC is alerted. Extending the filing window is a COMELEC action |
| API down at lock | Lock is refused until the voter list is built |
| API down during voting | No effect: voting reads only `election_voters` |
| Timeouts | 5 s per call, 2 retries with backoff, circuit breaker after 5 failures in 1 minute |

## Fake adapter
- Data comes from `server/test/fixtures/students.json`, which has about 200 students across every department and program, plus these edge cases:
  - a student on leave, a dropped student, a graduating student
  - a student who shifts program (the fake can change a record mid-test)
  - an email that isn't found (unverified user)
- `FAKE_STUDENT_API_LATENCY_MS` and `FAKE_STUDENT_API_FAIL_RATE` simulate a slow or failing API in integration tests.

## What to ask the university for
Bring this list when the contract is discussed:
1. Lookup by email and by SR-Code, and a bulk lookup
2. Enrolled students per department and program (paged)
3. Fields: SR-Code, name, department, program, year level, enrollment status, **expected graduation**
4. Authentication method (API key, OAuth client credentials, mTLS) and where it can be called from (IP allowlist)
5. Rate limits and maintenance windows (especially around election days)
6. A test or sandbox environment
7. Data sharing agreement under RA 10173
