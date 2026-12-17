import { describe, expect, it } from 'vitest';
import { positions } from '../data/election.js';
import {
  ABSTAIN,
  ballotReducer,
  initialBallot,
  isComplete,
  makeReceiptCode,
  roundTo5Minutes,
  summarize,
} from './ballot.js';

const pick = (state, positionId, choice) =>
  ballotReducer(state, { type: 'pick', positionId, choice, positions });

const fillAll = (choice = ABSTAIN) =>
  positions.reduce((s, p) => pick(s, p.id, choice === 'first' ? p.candidates[0].id : choice), initialBallot());

describe('picking', () => {
  it('records one pick per position and lets the voter change it', () => {
    let s = pick(initialBallot(), 'president', 'mv');
    s = pick(s, 'president', 'ro');
    expect(s.picks).toEqual({ president: 'ro' });
  });

  it('accepts abstain', () => {
    expect(pick(initialBallot(), 'secretary', ABSTAIN).picks.secretary).toBe(ABSTAIN);
  });

  it('rejects a candidate from another position', () => {
    const s = pick(initialBallot(), 'president', 'jc');
    expect(s.error).toBe('UNKNOWN_CANDIDATE');
    expect(s.picks).toEqual({});
  });

  it('rejects an unknown position', () => {
    expect(pick(initialBallot(), 'mayor', 'mv').error).toBe('UNKNOWN_POSITION');
  });
});

describe('submitting', () => {
  it('refuses an incomplete ballot', () => {
    const s = ballotReducer(pick(initialBallot(), 'president', 'mv'), { type: 'submit', positions });
    expect(s.status).toBe('draft');
    expect(s.error).toBe('BALLOT_INCOMPLETE');
  });

  it('submits a complete ballot once and gives a receipt', () => {
    const s = ballotReducer(fillAll('first'), { type: 'submit', positions });
    expect(s.status).toBe('submitted');
    expect(s.receipt).toMatch(/^[A-Z2-9]{3}-[A-Z2-9]{3}-[A-Z2-9]{3}$/);
  });

  it('a second submit returns ALREADY_VOTED and keeps the first receipt', () => {
    const once = ballotReducer(fillAll(), { type: 'submit', positions });
    const twice = ballotReducer(once, { type: 'submit', positions });
    expect(twice.error).toBe('ALREADY_VOTED');
    expect(twice.receipt).toBe(once.receipt);
  });

  it('no picks can change after submitting', () => {
    const done = ballotReducer(fillAll('first'), { type: 'submit', positions });
    const s = pick(done, 'president', 'ka');
    expect(s.error).toBe('ALREADY_VOTED');
    expect(s.picks.president).toBe('mv');
  });
});

describe('helpers', () => {
  it('isComplete is true only when every position has a pick', () => {
    expect(isComplete(initialBallot(), positions)).toBe(false);
    expect(isComplete(fillAll(), positions)).toBe(true);
  });

  it('summarize names the pick or Abstain for each position', () => {
    const s = pick(pick(initialBallot(), 'president', 'mv'), 'secretary', ABSTAIN);
    const rows = summarize(s, positions);
    expect(rows[0]).toMatchObject({ position: 'President', pick: 'Mara Villanueva', abstained: false });
    expect(rows[2]).toMatchObject({ position: 'Secretary', pick: 'Abstain', abstained: true });
    expect(rows[1].pick).toBeNull();
  });

  it('receipt codes skip look-alike characters', () => {
    const codes = Array.from({ length: 200 }, () => makeReceiptCode());
    expect(codes.join('')).not.toMatch(/[01OI]/);
  });

  it('receipt codes are repeatable with an injected random source', () => {
    expect(makeReceiptCode(() => 0)).toBe('AAA-AAA-AAA');
  });
});

describe('submit time', () => {
  it('keeps only the time rounded down to 5 minutes', () => {
    const now = new Date(2026, 11, 17, 9, 54, 37, 120);
    const s = ballotReducer(fillAll(), { type: 'submit', positions, now });
    expect(s.submittedAt).toEqual(new Date(2026, 11, 17, 9, 50, 0, 0));
  });

  it('leaves times already on a 5-minute mark alone', () => {
    const t = new Date(2026, 11, 17, 10, 5, 0, 0);
    expect(roundTo5Minutes(t)).toEqual(t);
  });
});
