import { Link, Navigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import QrCode from '../components/QrCode.jsx';
import Icon from '../components/Icon.jsx';
import { election, student } from '../data/election.js';
import { useVoting } from '../state/VotingContext.jsx';
import './Receipt.css';

export const formatWhen = (d) =>
  `${d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })} · ${d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}`;

/** Wallet-style pass. Shows THAT you voted, never WHO you picked. */
export default function Receipt() {
  const { ballot, positions } = useVoting();
  if (ballot.status !== 'submitted') return <Navigate to="/home" replace />;

  return (
    <PhoneFrame dark>
      <div className="receipt">
        <div className="receipt__hello">
          <span className="receipt__tick" aria-hidden="true">
            <Icon name="check" size={22} stroke={2.8} />
          </span>
          <div>
            <h1>You voted!</h1>
            <p>Salamat, {student.firstName}. Your ballot is in.</p>
          </div>
        </div>

        <article className="pass" aria-label="Vote receipt">
          <header className="pass__head">
            <span className="pass__logo" aria-hidden="true">
              <Icon name="shield" size={20} stroke={2.2} />
            </span>
            <div>
              <b>{election.shortTitle}</b>
              <small>{election.campus}</small>
            </div>
            <span className="pass__status">COUNTED</span>
          </header>
          <dl className="pass__fields">
            <div>
              <dt>VOTER</dt>
              <dd className="mono">{student.srCodeMasked}</dd>
            </div>
            <div>
              <dt>COLLEGE</dt>
              <dd>{student.college}</dd>
            </div>
            <div>
              <dt>SUBMITTED</dt>
              <dd>{formatWhen(ballot.submittedAt)}</dd>
            </div>
            <div>
              <dt>POSITIONS</dt>
              <dd>
                {positions.length} of {positions.length}
              </dd>
            </div>
          </dl>
          <div className="pass__tear" aria-hidden="true" />
          <div className="pass__code">
            <QrCode value={ballot.receipt} label={`QR code for receipt ${ballot.receipt}`} />
            <p className="mono">{ballot.receipt}</p>
            <small>Proves that you voted. It never shows who you picked.</small>
          </div>
        </article>

        <div className="receipt__actions">
          <button type="button" className="btn receipt__wallet">
            <Icon name="wallet" size={20} />
            Add to Wallet
          </button>
          <Link to="/voted" className="btn receipt__done">
            Done
          </Link>
        </div>
      </div>
    </PhoneFrame>
  );
}
