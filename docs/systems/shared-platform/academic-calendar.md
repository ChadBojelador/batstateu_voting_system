# Academic terms and calendar
[← Shared Platform](README.md) · [Overview](../../README.md)

- `academic_terms`: school years and semesters, used for accreditation and officer terms.
- `academic_calendar`: holidays and non-working days, used to count working days for letter deadlines.
- Past school years are kept read-only.

## Acceptance criteria
- [ ] Given a holiday added to `academic_calendar`, then working-day counts for letter deadlines skip it from then on.
- [ ] Given only one term, then it can be marked current.
- [ ] Given a past school year, then its terms and calendar can't be edited.
