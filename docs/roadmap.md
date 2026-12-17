# Roadmap, Verification and Open Decisions
[← Overview](README.md)

---

## Build phases
```mermaid
flowchart LR
    P1[Phase 1<br/>Identity + Orgs] --> P2[Phase 2<br/>Letter Tracking]
    P2 --> P3[Phase 3<br/>Events]
    P1 --> P4[Phase 4<br/>Candidacy]
    P2 -.officer history<br/>builds up.-> P4
    P4 --> P5[Phase 5<br/>Elections + Voting]
    P3 & P5 --> P6[Phase 6<br/>Hardening + mock election]
```

| Phase | Scope | Depends on | Docs |
|---|---|---|---|
| 1 | Identity and Access (Google sign-in, directory, roles, OTP) + Organizations | — | [1](systems/1-identity-access/README.md), [2](systems/2-organizations/README.md) |
| 2 | Letter Tracking (templates, conditions, actions, deadlines, stamp, verify page) | 1 | [4](systems/4-letter-tracking/README.md) |
| 3 | Events (types, proposal link, QR attendance, reports, compliance block) | 1, 2 | [3](systems/3-events/README.md) |
| 4 | Candidacy (rule engine, filing, review, party lists, protests, appeals) | 1, 2 | [5](systems/5-candidacy/README.md) |
| 5 | Elections and Voting (setup, lock, slots, OTP, `cast_ballot`, tally, certify, publish) | 4 | [6](systems/6-elections-voting/README.md) |
| 6 | Hardening: dashboards, PDF exports, load test, security review, mock election | all | [scale-and-security](scale-and-security.md) |

## Verification
| Level | What is tested |
|---|---|
| **Unit** | Rule engine, working-day calculation, route resolution, state transitions for letters, COCs and elections |
| **Database (RPC)** | `cast_ballot`: double vote, wrong slot, invalid or expired voting session, over-vote, closed election, retry with the same nonce returns the same receipt. `submit_coc`: outside the window, failing rule. `act_on_letter`: wrong step, conflict of interest. |
| **Concurrency** | 50 parallel `cast_ballot` calls from the same voter produce exactly 1 ballot |
| **Integration (fake Student API)** | Program mismatch blocked; a student who shifted programs is flagged at lock; filing pauses when the API is down |
| **Load** | See [scale-and-security.md](scale-and-security.md#load-test-acceptance) |
| **End-to-end mock run** | Accredit an org → route a proposal → hold an event with attendance → filing and review → vote across slots → certify → publish → officer turnover |

## Open decisions
| # | Decision | Affects |
|---|---|---|
| 1 | Student API contract: endpoints, fields (including expected graduation), authentication, rate limits. **Doesn't block development:** build against the fake in [student-api-interface.md](specs/student-api-interface.md) | Systems 1, 5, 6 |
| 2 | Base routes for each letter type and org level; the budget threshold ₱X; the definition of off-campus | System 4 |
| 3 | Default rules for each position (minimum year level and others) | System 5 |
| 4 | Confirm the proposed architecture and the hosting choice (cloud or university servers). **Postponed** until the [voting UI prototype](prototype/README.md) is agreed | [architecture.md](architecture.md) |
| 5 | Org extras: fees ledger, accomplishment reports | System 2 |
| 6 | Whether events with fees need a liquidation report | System 3 |
| 7 | Deadlines: N days for protests and for post-event reports | Systems 3, 5 |
| 8 | Confirm the retention periods with OSA and the Data Protection Officer | [data-retention.md](data-retention.md) |
| 9 | Confirm the Proposed voting changes: 20-minute voting session, nonce-based receipt, sharded turnout counters | System 6 |
