import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { ABSTAIN } from '../state/ballot.js';
import { useVoting } from '../state/VotingContext.jsx';
import './Ballot.css';

export const TONES = { red: '#8E0B16', ink: '#3B3133', grey: '#6B5E60' };

export default function Ballot() {
  const navigate = useNavigate();
  const { step: raw } = useParams();
  const { positions, ballot, pick } = useVoting();
  const step = Number(raw);
  const position = positions[step];
  if (!position) return <Navigate to="/ballot/0" replace />;

  const chosen = ballot.picks[position.id];
  const chosenName = chosen === ABSTAIN ? 'Abstain' : position.candidates.find((c) => c.id === chosen)?.name;
  const last = step === positions.length - 1;
  const next = last ? '/review' : `/ballot/${step + 1}`;
  const back = step === 0 ? '/verify' : `/ballot/${step - 1}`;

  return (
    <PhoneFrame>
      <div className="ballot">
        <div className="ballot__top">
          <Link to={back} className="icon-btn" aria-label="Back">
            <Icon name="back" size={22} stroke={2.2} />
          </Link>
          <div className="ballot__progress">
            <p className="eyebrow">
              Position {step + 1} of {positions.length} · Step 2 of 3
            </p>
            <div className="segments" role="img" aria-label={`Position ${step + 1} of ${positions.length}`}>
              {positions.map((p, i) => (
                <span key={p.id} className={i <= step ? 'on' : ''} />
              ))}
            </div>
          </div>
        </div>

        <div className="ballot__body">
          <div>
            <h1 className="large-title">{position.title}</h1>
            <p className="sub">Choose 1. You can change it before you submit.</p>
          </div>
          <div className="ballot__list" role="radiogroup" aria-label={position.title}>
            {position.candidates.map((c) => {
              const on = chosen === c.id;
              return (
                <div key={c.id} className={`cand ${on ? 'cand--on' : ''}`}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className="cand__pick"
                    onClick={() => pick(position.id, c.id)}
                  >
                    <span className="cand__avatar" style={{ background: TONES[c.tone] }} aria-hidden="true">
                      {c.initials}
                    </span>
                    <span className="cand__who">
                      <b>{c.name}</b>
                      <small>
                        {c.party} · {c.program}
                      </small>
                    </span>
                    <span className="radio" aria-hidden="true">
                      {on && <Icon name="check" size={16} stroke={3} />}
                    </span>
                  </button>
                  <div className="cand__foot">
                    <q>{c.line}</q>
                    <Link to={`/ballot/${step}/candidate/${c.id}`} className="link">
                      Platform
                    </Link>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={chosen === ABSTAIN}
              className={`abstain ${chosen === ABSTAIN ? 'abstain--on' : ''}`}
              onClick={() => pick(position.id, ABSTAIN)}
            >
              Skip this position (abstain)
            </button>
          </div>
        </div>

        <div className="dock">
          <div className="dock__pick">
            <p>Your pick</p>
            <b>{chosenName || 'None yet'}</b>
          </div>
          <button
            type="button"
            className="btn btn-primary dock__next"
            disabled={!chosen}
            onClick={() => navigate(next)}
          >
            {last ? 'Review ballot' : 'Next'}
            <Icon name="next" size={18} stroke={2.4} />
          </button>
        </div>
      </div>
    </PhoneFrame>
  );
}
