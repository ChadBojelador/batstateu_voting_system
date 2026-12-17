# Filing an application
[← 5. Candidacy](README.md) · [Overview](../../README.md) · Next: [Application lifecycle →](application-lifecycle.md)

## Filing period
- COMELEC sets the dates, the positions, the seats per position, the rules and the required documents.
- The default required document is the **Certificate of Grades**.

## Pre-check
The student sees ✅ or ❌ for each rule, with the reason, before writing anything. See [Eligibility rules](eligibility-rules.md).

## Application form
- Name, SR-Code, program and year are filled in from the Student API and cannot be edited.
- The student adds a photo, platform, bio and optional party list, and uploads the COG.
- The student accepts the election code and a sworn declaration, then submits with an OTP.
- The form can be saved as a draft.

## End-to-end flow

```mermaid
sequenceDiagram
    actor S as Student
    participant W as Web app
    participant A as API (candidacy)
    participant D as Student API
    participant C as COMELEC
    S->>W: choose election + position
    W->>A: POST /coc/precheck
    A->>D: fresh lookup (department, program, year, status)
    A->>A: run automatic rules
    A-->>W: rule results ✅/❌ + reasons
    alt any automatic rule fails
        W-->>S: blocked, shows reasons
    else all pass
        S->>W: fill form, upload Certificate of Grades, accept code of conduct
        W->>A: POST /coc (draft → submit with OTP)
        A->>A: re-run rules, store coc_rule_results
        A-->>C: appears in review queue
        C->>A: review: manual rule (COG) pass/fail + decision
        A->>D: fresh lookup again on approval
        A-->>S: Approved / For compliance / Disqualified (+ email)
    end
```

## Acceptance criteria
- [ ] Given the filing window is closed, when a student submits, then `FILING_CLOSED` is returned.
- [ ] Given a student who fails an automatic rule, when they pre-check, then each rule shows ✅ or ❌ with a reason, and submit is blocked with `RULES_NOT_MET`.
- [ ] Given the application form, then name, SR-Code, program and year come from the Student API and cannot be edited.
- [ ] Given no COG uploaded, when the student submits, then `DOCUMENT_REQUIRED` is returned.
- [ ] Given a valid application, when it is submitted with a verified `coc_submit` OTP, then the rules re-run, results are stored and it appears in the COMELEC queue.
