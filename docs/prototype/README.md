# Voting UI prototype: screens
[← Overview](../README.md) · Related: [casting-a-vote.md](../systems/6-elections-voting/casting-a-vote.md) · [ballot-secrecy.md](../systems/6-elections-voting/ballot-secrecy.md) · [app guide](../../prototype/README.md)

> **Status: prototype, fake data.** The student voting flow from [System 6](../systems/6-elections-voting/README.md) as a clickable React + Vite app in [`prototype/`](../../prototype/README.md). It has no API, database or real sign-in. The database (Supabase), the API and hosting are **postponed** until decisions D1 and D3 in [tasks.md](../tasks.md#before-anything-blocking-decisions) are made. The real app will be built in `client/` (task T00 onward), reusing these screens.

Run it: `cd prototype && npm install && npm run dev`. The demo email code is **482913**.

---

## The flow

```mermaid
flowchart LR
  A[Sign in] --> B[Home]
  B --> C[Verify email code]
  C --> D[Ballot step per position]
  D <--> E[Platform sheet]
  D --> F[Review]
  F -->|hold 1 s| G[Receipt]
  G --> H[Already voted]
  B --> I[Results]
  B --> J[Not open yet]
```

## Screens

| | |
|---|---|
| **1. Sign in.** Google sign-in with the school account (simulated). <br><br> ![Sign in](screenshots/01-sign-in.png) | **2. Home.** Countdown to close, shortcuts, turnout, upcoming elections. After voting, the hero links to the receipt. <br><br> ![Home](screenshots/02-home.png) |
| **3. Verify.** A 6-digit code sent to the school email opens a voting session ([casting-a-vote.md](../systems/6-elections-voting/casting-a-vote.md)). A wrong code is refused. <br><br> ![Verify](screenshots/03-verify.png) | **4. Ballot.** One position per step. Next stays off until a candidate or Abstain is picked. <br><br> ![Ballot](screenshots/04-ballot.png) |
| **5. Platform.** Bottom sheet with experience and promises; *Choose* picks and goes back. <br><br> ![Platform](screenshots/05-platform.png) | **6. Review.** Every pick, abstains marked. Submitting needs a 1-second hold, so a stray tap can't cast the ballot. <br><br> ![Review](screenshots/06-review.png) |
| **7. Receipt.** Code and QR, time rounded to 5 minutes. No candidate names ([ballot-secrecy.md](../systems/6-elections-voting/ballot-secrecy.md)). <br><br> ![Receipt](screenshots/07-receipt.png) | **8. Already voted.** Any later visit to the ballot lands here; a second submit returns `ALREADY_VOTED`. <br><br> ![Already voted](screenshots/08-already-voted.png) |
| **9. Not open yet.** Opening time, timeline and a reminder toggle. <br><br> ![Not open](screenshots/09-not-open.png) | **10. Results.** Winners per position and turnout. <br><br> ![Results](screenshots/10-results.png) |

## What the prototype checks

`npm test` (14 unit tests) and `npm run test:e2e` (12 Playwright checks) cover: wrong code refused, Next disabled without a pick, abstain shown on review, quick tap doesn't submit, hold submits, receipt shape, no names on the receipt, revote blocked, and the results winner.

## Not in the prototype (postponed)

| Item | Where it is planned |
|---|---|
| Database, RPCs (`cast_ballot`), Realtime turnout | Supabase, [architecture.md](../architecture.md#architecture-decisions), decision D1 |
| API and Google OAuth | Express + Supabase Auth, tasks T00, T06 |
| Real OTP email | Task T08 |
| Hosting | Open, [roadmap #4](../roadmap.md#open-decisions), decision D3 |
| Admin, candidacy and org screens | Later phases |
