# Accreditation
[← 2. Organizations](README.md) · [Overview](../../README.md) · Next: [Affiliation and members →](affiliation-and-members.md)

```mermaid
stateDiagram-v2
    [*] --> Applied
    Applied --> UnderReview
    UnderReview --> Accredited: OSA approves
    UnderReview --> Returned: OSA returns with remarks
    Returned --> UnderReview: resubmit
    Accredited --> Probation: OSA action
    Probation --> Accredited
    Accredited --> Expired: school year ends
    Expired --> Applied: renewal
    Accredited --> Inactive: OSA action
```

## Rules
- An org applies with documents, and OSA reviews and decides.
- Accreditation is renewed every school year.
- An org's status is Accredited, Probation, Expired or Inactive.
- **Profile**: name, logo, description, category (academic, non-academic, council, interest) and adviser.

## Acceptance criteria
- [ ] Given a new org application with documents, when OSA accredits it, then the org status is Accredited and an `org_accreditations` row exists for the current term.
- [ ] Given OSA returns an application, then remarks are required and the officers are notified.
- [ ] Given the academic term ends, when the expiry job runs, then Accredited and Probation orgs without a renewal for the new term become Expired.
- [ ] Given an Expired org, when an officer submits a letter or creates an event, then `ORG_NOT_ACTIVE` is returned.
