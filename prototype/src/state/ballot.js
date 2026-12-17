// Pure ballot rules for the prototype. No React here, so they can be unit
// tested and later compared against the real cast_ballot RPC behaviour
// (docs/systems/6-elections-voting/casting-a-vote.md).

export const ABSTAIN = 'abstain';

// No 0/O or 1/I, so a receipt can be read aloud or typed without mistakes.
const RECEIPT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** @typedef {{ picks: Record<string, string>, status: 'draft' | 'submitted', receipt: string | null, error: string | null }} BallotState */

/** @returns {BallotState} */
export function initialBallot() {
  return { picks: {}, status: 'draft', receipt: null, error: null };
}

/**
 * Makes a receipt code like "VX7-K2M-9QH".
 * @param {() => number} random returns [0, 1); injectable for tests
 */
export function makeReceiptCode(random = Math.random) {
  let out = '';
  for (let i = 0; i < 9; i++) {
    if (i > 0 && i % 3 === 0) out += '-';
    out += RECEIPT_ALPHABET[Math.floor(random() * RECEIPT_ALPHABET.length)];
  }
  return out;
}

/** True when every position has a pick (a candidate or abstain). */
export function isComplete(state, positions) {
  return positions.every((p) => Boolean(state.picks[p.id]));
}

/** One row per position for the review screen. */
export function summarize(state, positions) {
  return positions.map((p) => {
    const pick = state.picks[p.id];
    const candidate = p.candidates.find((c) => c.id === pick);
    return {
      positionId: p.id,
      position: p.title,
      pick: candidate ? candidate.name : pick === ABSTAIN ? 'Abstain' : null,
      abstained: pick === ABSTAIN,
    };
  });
}

/**
 * @param {BallotState} state
 * @param {{ type: 'pick', positionId: string, choice: string, positions: any[] }
 *   | { type: 'submit', positions: any[], random?: () => number }
 *   | { type: 'reset' }} action
 * @returns {BallotState}
 */
export function ballotReducer(state, action) {
  switch (action.type) {
    case 'pick': {
      if (state.status === 'submitted') return { ...state, error: 'ALREADY_VOTED' };
      const position = action.positions.find((p) => p.id === action.positionId);
      if (!position) return { ...state, error: 'UNKNOWN_POSITION' };
      const valid = action.choice === ABSTAIN || position.candidates.some((c) => c.id === action.choice);
      if (!valid) return { ...state, error: 'UNKNOWN_CANDIDATE' };
      return { ...state, picks: { ...state.picks, [action.positionId]: action.choice }, error: null };
    }
    case 'submit': {
      // Mirrors cast_ballot: a second submit never makes a second receipt.
      if (state.status === 'submitted') return { ...state, error: 'ALREADY_VOTED' };
      if (!isComplete(state, action.positions)) return { ...state, error: 'BALLOT_INCOMPLETE' };
      return { ...state, status: 'submitted', receipt: makeReceiptCode(action.random), error: null };
    }
    case 'reset':
      return initialBallot();
    default:
      return state;
  }
}
