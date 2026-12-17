import { Link, Navigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { election } from '../data/election.js';
import { useVoting } from '../state/VotingContext.jsx';
import { formatWhen } from './Receipt.jsx';
import './Voted.css';

/** Shown when a voter opens the ballot again after voting. */
export default function Voted() {
  const { ballot } = useVoting();
  if (ballot.status !== 'submitted') return <Navigate to="/home" replace />;

  return (
    <PhoneFrame>
      <div className="voted">
        <div className="topbar">
          <Link to="/home" className="icon-btn" aria-label="Back to home">
            <Icon name="back" size={22} stroke={2.2} />
          </Link>
        </div>
        <div className="voted__body">
          <span className="voted__badge" aria-hidden="true">
            <span>
              <Icon name="check" size={46} stroke={2.6} />
            </span>
          </span>
          <div>
            <h1 className="large-title">You already voted</h1>
            <p className="voted__lead">
              Each student votes once. Your ballot for {election.shortTitle} was counted on{' '}
              {formatWhen(ballot.submittedAt)}.
            </p>
          </div>
          <div className="card voted__code">
            <div>
              <small>Receipt code</small>
              <p className="mono">{ballot.receipt}</p>
            </div>
            <Link to="/receipt" className="link">
              View pass
            </Link>
          </div>
          <p className="voted__report">
            Think someone else used your account?{' '}
            <Link to="/voted" className="link">
              Report it to COMELEC
            </Link>
          </p>
        </div>
        <div className="voted__actions">
          <Link to="/results" className="btn btn-primary">
            See live turnout
          </Link>
          <Link to="/home" className="btn btn-plain">
            Back to home
          </Link>
        </div>
      </div>
    </PhoneFrame>
  );
}
