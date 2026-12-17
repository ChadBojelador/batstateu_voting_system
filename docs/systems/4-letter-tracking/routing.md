# Routing
[← 4. Letter Tracking](README.md) · [Overview](../../README.md) · Next: [Approval at one step →](approvals.md)

```mermaid
flowchart LR
    T[Routing template<br/>by letter type + org level] --> B[Base chain<br/>Adviser → OSA → Dean]
    C{Conditions} -->|budget > ₱X| F[+ Finance]
    C -->|off-campus / overnight| D[+ Campus Director]
    C -->|on-campus venue| V[+ Venue office]
    B --> R[Resolved route<br/>frozen on submit]
    F --> R
    D --> R
    V --> R
```
- The route is **resolved and frozen** when the letter is submitted and stored in `letter_route_steps`. Later edits to a template never affect letters already in progress.
- Officers cannot change the route.

## Acceptance criteria
- [ ] Given a template and conditions, when a letter is submitted, then the resolved route is stored in `letter_route_steps` and never changes.
- [ ] Given a template is edited after submission, then letters already in progress keep their original route.
- [ ] Given a budget above the threshold, then Finance is inserted at the configured position.
- [ ] Given an officer, then no API route lets them change a letter's route.
