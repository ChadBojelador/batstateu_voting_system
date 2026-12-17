import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VotingProvider, useVoting } from './state/VotingContext.jsx';
import SignIn from './screens/SignIn.jsx';
import Home from './screens/Home.jsx';
import Verify from './screens/Verify.jsx';
import Ballot from './screens/Ballot.jsx';
import Platform from './screens/Platform.jsx';
import Review from './screens/Review.jsx';
import Receipt from './screens/Receipt.jsx';
import Voted from './screens/Voted.jsx';
import NotOpen from './screens/NotOpen.jsx';
import Results from './screens/Results.jsx';

/** Screens of the voting flow. Once the ballot is in, they send you to "already voted". */
function VotingOnly({ children }) {
  const { ballot } = useVoting();
  return ballot.status === 'submitted' ? <Navigate to="/voted" replace /> : children;
}

/** Ballot screens need the 6-digit code first. */
function VerifiedOnly({ children }) {
  const { verified } = useVoting();
  return verified ? children : <Navigate to="/verify" replace />;
}

export default function App() {
  return (
    <VotingProvider>
      {/* HashRouter: works on any static host with no rewrite rules. */}
      <HashRouter>
        <Routes>
          <Route path="/" element={<SignIn />} />
          <Route path="/home" element={<Home />} />
          <Route
            path="/verify"
            element={
              <VotingOnly>
                <Verify />
              </VotingOnly>
            }
          />
          <Route
            path="/ballot/:step"
            element={
              <VotingOnly>
                <VerifiedOnly>
                  <Ballot />
                </VerifiedOnly>
              </VotingOnly>
            }
          />
          <Route
            path="/ballot/:step/candidate/:candidateId"
            element={
              <VotingOnly>
                <VerifiedOnly>
                  <Platform />
                </VerifiedOnly>
              </VotingOnly>
            }
          />
          <Route
            path="/review"
            element={
              <VotingOnly>
                <VerifiedOnly>
                  <Review />
                </VerifiedOnly>
              </VotingOnly>
            }
          />
          <Route path="/receipt" element={<Receipt />} />
          <Route path="/voted" element={<Voted />} />
          <Route path="/not-open" element={<NotOpen />} />
          <Route path="/results" element={<Results />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </VotingProvider>
  );
}
