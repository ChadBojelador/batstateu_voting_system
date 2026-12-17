# Results and certification
[← 6. Elections and Voting](README.md) · [Overview](../../README.md)

```mermaid
flowchart LR
    C[Closed] --> T[tally_election RPC<br/>refuses unless Closed]
    T --> R[Draft results]
    R --> C1[COMELEC member 1 certifies]
    C1 --> C2[COMELEC member 2 certifies]
    C2 -->|campus-wide| O[OSA countersigns]
    C2 -->|org election| P
    O --> P[Published publicly<br/>full counts + PDF + hash]
    P --> TO[Winners → officer turnover<br/>in System 2]
```
- While voting is open, only **turnout** is visible, never vote counts.
- COMELEC breaks ties manually and must record the reason.

## Acceptance criteria
- [ ] Given the election is still Voting, when the tally is requested, then `TALLY_NOT_ALLOWED` is returned; only turnout is visible.
- [ ] Given draft results, when the same COMELEC member certifies twice, then the second is refused; two distinct members are needed.
- [ ] Given a campus-wide election, then it can't be published until OSA countersigns.
- [ ] Given a tie, then COMELEC must pick the winner and record a reason before certifying.
- [ ] Given published results, then the counts, PDF and hash are public, and the winners are sent to officer turnover.
