import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { useVoting } from '../state/VotingContext.jsx';
import { TONES } from './Ballot.jsx';
import './Platform.css';

/** Bottom sheet with one candidate's platform, over a dimmed ballot. */
export default function Platform() {
  const navigate = useNavigate();
  const { step, candidateId } = useParams();
  const { positions, pick } = useVoting();
  const position = positions[Number(step)];
  const c = position?.candidates.find((x) => x.id === candidateId);
  if (!c) return <Navigate to="/ballot/0" replace />;

  const back = `/ballot/${step}`;
  const first = c.name.split(' ')[0];

  return (
    <PhoneFrame>
      <div className="behind" aria-hidden="true">
        <span style={{ width: 160, height: 30 }} />
        <span />
        <span />
      </div>
      <Link to={back} className="scrim" aria-label="Close" tabIndex={-1} />

      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <span className="sheet__grabber" aria-hidden="true" />
        <div className="sheet__head">
          <span className="sheet__avatar" style={{ background: TONES[c.tone] }} aria-hidden="true">
            {c.initials}
          </span>
          <div>
            <p className="sheet__for">For {position.title}</p>
            <h1 id="sheet-title">{c.name}</h1>
            <p className="sheet__meta">
              {c.party} · {c.program}
            </p>
          </div>
          <Link to={back} className="sheet__close" aria-label="Close">
            <Icon name="close" size={18} stroke={2.4} />
          </Link>
        </div>

        {c.experience && (
          <ul className="chips" aria-label="Experience">
            {c.experience.map((e, i) => (
              <li key={e} className={i === 0 ? 'chip chip--red' : 'chip'}>
                {e}
              </li>
            ))}
          </ul>
        )}

        <div className="promises">
          <h2>{c.promises ? `Top ${c.promises.length} promises` : 'In one line'}</h2>
          {c.promises ? (
            <ol>
              {c.promises.map(([head, rest], i) => (
                <li key={head}>
                  <span aria-hidden="true">{i + 1}</span>
                  <p>
                    <b>{head}</b> {rest}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="promises__line">“{c.line}”</p>
          )}
        </div>

        <div className="sheet__actions">
          <Link to={back} className="btn sheet__back">
            Back
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              pick(position.id, c.id);
              navigate(back);
            }}
          >
            Choose {first}
          </button>
        </div>
      </section>
    </PhoneFrame>
  );
}
