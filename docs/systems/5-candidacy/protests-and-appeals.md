# Protests and appeals
[← 5. Candidacy](README.md) · [Overview](../../README.md)

```mermaid
flowchart TD
    L[Candidate list published] --> P{Protest filed<br/>within N days?}
    P -->|no| OK[Candidate stays]
    P -->|yes, with evidence| C[COMELEC rules]
    C -->|dismissed| OK
    C -->|upheld| DQ[Disqualified]
    DQ --> AP{Appeal? once}
    AP -->|no| END[Final]
    AP -->|yes| OSA[OSA decides - final]
    OSA -->|granted| OK
    OSA -->|upheld| END
```

## Acceptance criteria
- [ ] Given the candidate list is published, when a protest is filed after the protest deadline, then `PROTEST_WINDOW_CLOSED` is returned.
- [ ] Given COMELEC upholds a protest, then the candidate is Disqualified and can appeal once to OSA.
- [ ] Given OSA decides an appeal, then the decision is final and no further appeal is possible.
- [ ] Given every protest and appeal decision, then a reason is required and recorded.
