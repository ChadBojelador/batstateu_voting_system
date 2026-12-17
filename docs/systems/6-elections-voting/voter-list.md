# Voter list
[← 6. Elections and Voting](README.md) · [Overview](../../README.md) · Next: [Voting slots →](voting-slots.md)

| Election scope | Voter list built from |
|---|---|
| Program org | Students of the program (Student API) |
| Department org | Students of the department (Student API) |
| Campus council | All enrolled students (Student API) |

When the election is Locked, the voter list is **frozen** into `election_voters`. Adding a voter after that requires a logged COMELEC action with a reason.

## Acceptance criteria
- [ ] Given a department org election, when the election locks, then `election_voters` holds exactly the enrolled students of that department per the Student API.
- [ ] Given the Student API is down, when COMELEC tries to lock, then the lock is refused.
- [ ] Given a student missing from the list after lock, when COMELEC adds them, then a reason is required and an `election_admin_actions` row is written.
- [ ] Given a student not on the list, when they request a vote OTP, then `NOT_ON_VOTER_LIST` is returned.
