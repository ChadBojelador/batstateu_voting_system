# Student voting UI prototype

A clickable React + Vite prototype of the student voting flow (System 6), built on **fake data only**. It has no server, no database and no real sign-in. It exists so the team can agree on the screens before the real `client/` is built.

Screenshots and a walkthrough are in [docs/prototype/README.md](../docs/prototype/README.md).

> **Postponed:** the database (Supabase), the API and hosting are not part of this prototype. They wait for decisions D1 and D3 in [docs/tasks.md](../docs/tasks.md#before-anything-blocking-decisions).

## Run it

Needs Node.js 22.

```bash
cd prototype
npm install
npm run dev        # http://localhost:5173
```

| Script             | What it does                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`      | Dev server with hot reload                                                                                                                                                                     |
| `npm run build`    | Production build into `dist/` (relative paths, so it opens from any folder)                                                                                                                    |
| `npm run preview`  | Serves the built `dist/`                                                                                                                                                                       |
| `npm test`         | Vitest unit tests for the ballot rules (`src/state/ballot.test.js`)                                                                                                                            |
| `npm run lint`     | ESLint, then Prettier check                                                                                                                                                                    |
| `npm run format`   | Prettier write                                                                                                                                                                                 |
| `npm run test:e2e` | Run `npm run build` first. Starts `vite preview` on port 4179 and clicks through the whole flow with Playwright. `SCREENSHOTS=1` also saves the screenshots into `docs/prototype/screenshots/` |

On a phone-sized window (under 500 px) the iPhone frame is hidden and the app fills the screen.

## Demo data

| Thing      | Value                                                 |
| ---------- | ----------------------------------------------------- |
| Student    | Juan Santos, SR-Code 23-04512, CICS                   |
| Election   | CICS Student Council 2026, 5 positions, 12 candidates |
| Sign-in    | Any input; the button goes straight to Home           |
| Email code | **482913** (or tap _From Mail_ on the keypad)         |

All of it is in `src/data/election.js`.

## The flow

```mermaid
flowchart LR
  A[Sign in] --> B[Home]
  B --> C[Verify email code]
  C --> D[Ballot, one position per step]
  D --> E[Candidate platform sheet]
  E --> D
  D --> F[Review]
  F -->|hold 1 s| G[Receipt]
  G --> H[Already voted]
  B --> I[Results]
  B --> J[Not open yet]
```

| Route                          | Screen                                                          |
| ------------------------------ | --------------------------------------------------------------- |
| `#/`                           | Sign in                                                         |
| `#/home`                       | Dashboard: countdown, shortcuts, turnout, upcoming              |
| `#/verify`                     | 6-digit email code with keypad                                  |
| `#/ballot/:step`               | One position per step; Next stays off until a pick (or Abstain) |
| `#/ballot/:step/candidate/:id` | Platform sheet with _Choose_                                    |
| `#/review`                     | Summary; hold the button for 1 second to submit                 |
| `#/receipt`                    | Receipt code and QR                                             |
| `#/voted`                      | Shown on any later visit to the ballot                          |
| `#/not-open`                   | Before voting opens, with a reminder toggle                     |
| `#/results`                    | Winners and turnout                                             |

Guards in `src/App.jsx`: the ballot needs a verified code, and once the ballot is submitted every ballot route sends you to _Already voted_.

## Rules copied from the design docs

These follow [ballot-secrecy.md](../docs/systems/6-elections-voting/ballot-secrecy.md) and [casting-a-vote.md](../docs/systems/6-elections-voting/casting-a-vote.md), in miniature:

- The receipt shows a code (`XXX-XXX-XXX`, no 0/O/1/I) and a time **rounded to 5 minutes**. It never shows who you voted for.
- A second submit returns `ALREADY_VOTED` and keeps the first receipt.
- An incomplete ballot returns `BALLOT_INCOMPLETE`. Abstain counts as an answer.
- Submitting needs a deliberate 1-second hold. Keyboard (Enter/Space) and reduced-motion users confirm with one press.

In the real system these rules live in the `cast_ballot` RPC. Here they are a pure reducer (`src/state/ballot.js`) so they can be unit tested.

## Layout

```
src/
  components/   Icon, PhoneFrame, TabBar, HoldButton, QrCode
  data/         election.js (fake data)
  screens/      one .jsx + .css per screen
  state/        ballot.js (rules), ballot.test.js, VotingContext.jsx
  styles/       tokens.css (colors, radii), base.css (buttons, cards, type)
e2e/flow.mjs    Playwright walkthrough (12 checks)
```

Style: strong BatStateU red (`#c41422`) on warm neutrals, Inter and IBM Plex Mono, iOS-like frame and glass tab bar.
