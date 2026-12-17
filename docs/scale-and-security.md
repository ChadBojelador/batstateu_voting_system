# Scale and Security
[← Overview](README.md) · Related: [architecture.md](architecture.md)

---

## Scale: 30,000+ users

### Where the load comes from
The worst case is a **campus-wide election**. Thousands of students open the ballot as soon as their slot opens, and each vote needs an OTP email plus one write.

```mermaid
flowchart LR
    subgraph Before["Before voting (no time pressure)"]
        A[Student API lookups] --> B[Eligibility checks]
        B --> C[Freeze election_voters]
        C --> D[Build + cache ballot payload]
    end
    subgraph During["During voting (hot path)"]
        E[Indexed lookup in election_voters] --> F[OTP email via queue]
        F --> G[Cached ballot]
        G --> H[cast_ballot: one short transaction]
        H --> I[Turnout counter → Realtime]
    end
    Before --> During
```
**Principle:** do every expensive or external call **before** voting opens. During voting, only fast database reads and a single short write are left.

### Risks and mitigations
| Risk | Mitigation |
|---|---|
| A spike when voting opens | **Department slots** cap concurrency at one department plus the catch-up window |
| The Student API is slow or down on election day | All eligibility is resolved before Locked; voting reads only `election_voters` |
| Ballot page load | The ballot payload is built once at lock and cached in memory and at the CDN |
| Write contention | `cast_ballot` is one short transaction; a unique index prevents double votes without locking the table |
| Retries and double submits | A retry with the same receipt nonce returns the same receipt; the unique participation row blocks a second ballot |
| Turnout queries | Counter rows are updated in the transaction and pushed over Realtime, so there is no `COUNT(*)` |
| One hot counter row per department during its slot | Each vote increments one of 16 random shard rows; turnout is the sum |
| Slow voters losing their OTP | The OTP opens a 20-minute voting session |
| Too many database connections | Supavisor pooling and stateless API instances |
| Burst of OTP emails | Queued sending, per-user limits, and slots that keep the rate within provider limits; SPF and DKIM set up so codes aren't spam-filtered |
| Abuse or bots | Rate limits per user and IP on login, OTP and cast |
| Large frontend bundle | Code split per role; voters download only the ballot screen |

### Indexes (minimum)
- `election_voters (election_id, user_id)` primary key
- `voter_participation (election_id, user_id)` unique
- `letters (status, current_step)` and `letter_route_steps (office_id, acted_at)` for the signatory inboxes
- `org_members (org_id, status)` and `org_officers (user_id, term_end)`
- `coc_applications (election_id, status)`

### Load test acceptance
| Scenario | Target |
|---|---|
| 30,000 voters across the full slot schedule | `cast_ballot` p95 < 500 ms, errors < 0.1% |
| Worst slot: 5,000 voters within 10 minutes | Same targets |
| Correctness after the run | Exactly one `voter_participation` row per voter; ballot count = participation count |

Tool: k6 or Artillery, run against a staging copy before the first real election.

### Monitoring
- Error tracking (server and client)
- Database CPU, connections and slow queries dashboard
- Alerts when `cast_ballot` p95 or error rate rises, or the OTP email queue backs up

---

## Security checklist
**Identity**
- [ ] Google sign-in locked to the university domain and verified against the Student API
- [ ] Two-factor (OTP) for OSA, COMELEC and signatories
- [ ] Recent sign-in required for voting, approving and certifying

**Data protection**
- [ ] Secret keys only on the server; the client never talks to the database directly
- [ ] Private storage buckets with signed URLs; COG access is logged
- [ ] Privacy notice and consent (RA 10173); collect only the data needed
- [ ] Retention schedule applied (see [data-retention.md](data-retention.md))

**Integrity**
- [ ] Append-only logs: `letter_actions`, `coc_reviews`, `election_admin_actions`, `audit_log`
- [ ] No delete grants on election, ballot or candidacy tables; records are voided with a reason
- [ ] Ballot secrecy built into the schema, with rounded timestamps; receipts derived from a client-held nonce
- [ ] No logging of choices, nonces, receipts, OTPs or session tokens; statement logging off for the voting role
- [ ] Insert-order leaks handled (see [Ballot secrecy](systems/6-elections-voting/ballot-secrecy.md#known-limits-and-mitigations))
- [ ] Conflict-of-interest checks inside the RPCs
- [ ] `SECURITY DEFINER` RPCs revoked from `PUBLIC, anon, authenticated`

**Operations**
- [ ] Rate limits on login, OTP and cast
- [ ] Load test passed
- [ ] Security review before go-live
- [ ] Backups and a restore drill before election day
