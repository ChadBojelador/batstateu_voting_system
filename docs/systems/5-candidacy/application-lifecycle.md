# Application lifecycle
[← 5. Candidacy](README.md) · [Overview](../../README.md) · Next: [Eligibility rule engine →](eligibility-rules.md)

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit + OTP (within filing window)
    Submitted --> UnderReview
    UnderReview --> ForCompliance: COMELEC returns
    ForCompliance --> UnderReview: student resubmits before deadline
    ForCompliance --> Disqualified: deadline missed
    UnderReview --> Approved: all rules pass + COMELEC approves
    UnderReview --> Disqualified: COMELEC disqualifies (reason required)
    Disqualified --> OnAppeal: student appeals (once)
    OnAppeal --> Approved: OSA grants
    OnAppeal --> Disqualified: OSA upholds (final)
    Approved --> Withdrawn: candidate withdraws (before ballot lock)
    Approved --> Disqualified: protest upheld
```

## Rules
- **Withdrawal** is allowed until ballot lock. Optionally, a party list can substitute a candidate before lock.
- **Notifications** at every status change.

## Acceptance criteria
- [ ] Given an application in ForCompliance, when the compliance deadline passes, then the job sets it to Disqualified with the reason "compliance deadline missed".
- [ ] Given a disqualified applicant, then they can file exactly one appeal; a second returns `APPEAL_ALREADY_FILED`.
- [ ] Given an approved candidate, when they withdraw before ballot lock, then the status is Withdrawn; after lock, it is refused.
- [ ] Given any status change, then the applicant gets an in-app notification and an email.
