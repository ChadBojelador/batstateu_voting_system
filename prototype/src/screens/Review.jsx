import { Link, useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import HoldButton from '../components/HoldButton.jsx';
import Icon from '../components/Icon.jsx';
import { isComplete, summarize } from '../state/ballot.js';
import { useVoting } from '../state/VotingContext.jsx';
import './Review.css';

export default function Review() {
  const navigate = useNavigate();
  const { ballot, positions, submit } = useVoting();
  const rows = summarize(ballot, positions);
  const complete = isComplete(ballot, positions);

  const send = () => {
    submit();
    // Let the full bar show for a beat before moving on.
    setTimeout(() => navigate('/receipt', { replace: true }), 250);
  };

  return (
    <PhoneFrame>
      <div className="review">
        <div className="topbar">
          <Link to={`/ballot/${positions.length - 1}`} className="icon-btn" aria-label="Back to ballot">
            <Icon name="back" size={22} stroke={2.2} />
          </Link>
          <span className="eyebrow">Step 3 of 3</span>
          <span style={{ width: 44 }} />
        </div>

        <div className="review__body">
          <div>
            <h1 className="large-title">Review your ballot</h1>
            <p className="sub">Check each pick. After you submit, it can’t be changed.</p>
          </div>
          <ul className="card review__list">
            {rows.map((r, i) => (
              <li key={r.positionId}>
                <div>
                  <small>{r.position}</small>
                  <b className={r.abstained || !r.pick ? 'muted' : ''}>{r.pick ?? 'No pick yet'}</b>
                </div>
                <Link to={`/ballot/${i}`} className="link">
                  Change
                </Link>
              </li>
            ))}
          </ul>
          <p className="review__note">
            <Icon name="lock" size={20} />
            Your choices are sealed and stored apart from your name. Nobody, admins included, can link them to you.
          </p>
        </div>

        <div className="review__dock">
          {complete ? (
            <>
              <HoldButton onConfirm={send}>
                <Icon name="hand" size={20} stroke={2.2} />
                Hold to submit vote
              </HoldButton>
              <p>Press and hold for 1 second, so nothing gets sent by accident.</p>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary" disabled style={{ width: '100%' }}>
                Hold to submit vote
              </button>
              <p>Pick a candidate or abstain for every position first.</p>
            </>
          )}
        </div>
      </div>
    </PhoneFrame>
  );
}
