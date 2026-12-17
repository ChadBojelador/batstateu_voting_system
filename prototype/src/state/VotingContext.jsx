import { createContext, useContext, useMemo, useReducer, useState } from 'react';
import { positions } from '../data/election.js';
import { ballotReducer, initialBallot } from './ballot.js';

const VotingContext = createContext(null);

/** Holds the voter's session for the prototype: code check and ballot. */
export function VotingProvider({ children }) {
  const [ballot, dispatch] = useReducer(ballotReducer, undefined, initialBallot);
  const [verified, setVerified] = useState(false);

  const value = useMemo(
    () => ({
      ballot,
      positions,
      verified,
      verify: () => setVerified(true),
      pick: (positionId, choice) => dispatch({ type: 'pick', positionId, choice, positions }),
      submit: () => dispatch({ type: 'submit', positions }),
      reset: () => {
        dispatch({ type: 'reset' });
        setVerified(false);
      },
    }),
    [ballot, verified],
  );

  return <VotingContext.Provider value={value}>{children}</VotingContext.Provider>;
}

export function useVoting() {
  const ctx = useContext(VotingContext);
  if (!ctx) throw new Error('useVoting must be used inside <VotingProvider>');
  return ctx;
}
