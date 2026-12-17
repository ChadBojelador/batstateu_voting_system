# Party lists
[← 5. Candidacy](README.md) · [Overview](../../README.md) · Next: [Protests and appeals →](protests-and-appeals.md)

- COMELEC registers and accredits them.
- The party list head confirms each member's application.
- The number of members cannot exceed the number of seats.
- Party lists become read-only at ballot lock (campaign freeze).

## Acceptance criteria
- [ ] Given a party list with as many members as seats, when another application joins it, then `PARTY_LIST_FULL` is returned.
- [ ] Given an application that names a party list, then it counts as a member only after the party list head confirms it.
- [ ] Given the election is Locked, then party list changes return `CAMPAIGN_FROZEN`.
