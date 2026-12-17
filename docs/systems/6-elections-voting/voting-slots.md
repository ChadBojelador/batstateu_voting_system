# Voting slots
[← 6. Elections and Voting](README.md) · [Overview](../../README.md) · Next: [Casting a vote →](casting-a-vote.md)

```mermaid
gantt
    title Example campus council voting day
    dateFormat HH:mm
    axisFormat %H:%M
    section Slots
    College of Engineering      :08:00, 2h
    College of Architecture     :10:00, 2h
    College of Informatics      :13:00, 2h
    College of Industrial Tech  :15:00, 2h
    Catch-up window (everyone not yet voted) :17:00, 3h
```
- Each department votes in its own slot.
- A final **catch-up window** lets anyone who has not voted yet cast a ballot.
- Slots spread the load across the day. See [scale-and-security.md](../../scale-and-security.md).

## Acceptance criteria
- [ ] Given a student of the College of Engineering at 11:00 when their slot was 08:00–10:00, then `SLOT_NOT_OPEN` is returned with the catch-up window time.
- [ ] Given the catch-up window, then any student on the list who hasn't voted can vote.
- [ ] Given the first slot's opening time, then the job moves the election from Locked to Voting; at the end of the catch-up window, to Closed.
- [ ] Given slots, then no two slots for the same department overlap.
