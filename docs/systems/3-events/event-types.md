# Event types and routing conditions
[← 3. Events](README.md) · [Overview](../../README.md) · Next: [QR attendance →](attendance.md)

An event can have several types; for example, off-campus with fees.

| Type flag | Adds to the proposal letter route | Required fields |
|---|---|---|
| `on_campus` | Venue reservation office | venue |
| `off_campus` / `overnight` | Campus Director | parent consent forms, participant list |
| `online` | — | platform link |
| `with_fees` | Finance | budget breakdown |

See [Letter routing](../4-letter-tracking/routing.md) for how these conditions build the route.

## Acceptance criteria
- [ ] Given an event flagged `off_campus` and `with_fees`, when the proposal is submitted, then the route includes Campus Director and Finance.
- [ ] Given an `on_campus` event without a venue, when it is submitted, then `MISSING_REQUIRED_FIELDS` lists `venue`.
- [ ] Given an `online` event, then a platform link is required and no venue office is added.
- [ ] Given an event with no type flag, then it cannot be saved.
