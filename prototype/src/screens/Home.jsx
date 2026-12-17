import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import TabBar from '../components/TabBar.jsx';
import Icon from '../components/Icon.jsx';
import { candidateCount, election, positions, student, upcoming } from '../data/election.js';
import { useVoting } from '../state/VotingContext.jsx';
import './Home.css';

const toSeconds = (hms) => hms.split(':').reduce((t, n) => t * 60 + Number(n), 0);
const pad = (n) => String(n).padStart(2, '0');
const format = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

/** Counts down once a second (text only, so no motion concerns). */
function useCountdown(start) {
  const [left, setLeft] = useState(() => toSeconds(start));
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return format(left);
}

const SHORTCUTS = [
  { to: '/verify', label: 'Ballot', icon: 'ballot' },
  { to: '/results', label: 'Candidates', icon: 'users' },
  { to: '/results', label: 'Results', icon: 'chart' },
  { to: '/not-open', label: 'Schedule', icon: 'calendar' },
];

export default function Home() {
  const { ballot } = useVoting();
  const voted = ballot.status === 'submitted';
  const timeLeft = useCountdown(election.timeLeft);
  const { voted: n, eligible } = election.turnout;
  const pct = Math.round((n / eligible) * 100);

  return (
    <PhoneFrame>
      <main className="home">
        <div className="home__hello">
          <span className="avatar" aria-hidden="true">
            {student.initials}
          </span>
          <div className="home__name">
            <p className="eyebrow">Magandang umaga,</p>
            <h1>
              {student.firstName} {student.lastName}
            </h1>
          </div>
          <Link to="/home" className="icon-btn home__bell" aria-label="Notifications, 2 new">
            <Icon name="bell" size={22} />
            <span className="home__dot" aria-hidden="true" />
          </Link>
        </div>

        <aside className="tip">
          <span className="tip__icon">
            <Icon name="bulb" size={18} />
          </span>
          <p>
            <b>Tip:</b> voting takes about 3 minutes. Keep your email open for the 6-digit code.
          </p>
        </aside>

        <section className="hero" aria-labelledby="hero-title">
          <span className="hero__ring" aria-hidden="true" />
          <span className="hero__badge">
            <span aria-hidden="true" />
            {voted ? 'YOU VOTED' : `POLLS OPEN · ${student.college}`}
          </span>
          <div>
            <h2 id="hero-title">{election.title}</h2>
            <p>
              {voted ? 'Thanks for voting. Results come out Dec 19.' : `Your slot closes at ${election.slotCloses}.`}
            </p>
          </div>
          <div className="hero__row">
            {voted ? (
              <Link to="/receipt" className="hero__cta">
                View receipt <Icon name="next" size={18} stroke={2.4} />
              </Link>
            ) : (
              <>
                <div>
                  <p className="hero__label">Time left</p>
                  <p className="hero__time mono" role="timer">
                    {timeLeft}
                  </p>
                </div>
                <Link to="/verify" className="hero__cta">
                  Vote now <Icon name="next" size={18} stroke={2.4} />
                </Link>
              </>
            )}
          </div>
        </section>

        <nav className="shortcuts" aria-label="Shortcuts">
          {SHORTCUTS.map((s) => (
            <Link key={s.label} to={s.to} className="shortcut">
              <span>
                <Icon name={s.icon} size={26} />
              </span>
              {s.label}
            </Link>
          ))}
        </nav>

        <div className="stats">
          <div className="card stat">
            <p className="eyebrow">{student.college} turnout</p>
            <p className="stat__big">{pct}%</p>
            <div className="bar" role="img" aria-label={`${pct} percent have voted`}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="stat__small">
              {n.toLocaleString()} of {eligible.toLocaleString()} voted
            </p>
          </div>
          <div className="card stat">
            <p className="eyebrow">On your ballot</p>
            <p className="stat__big">
              {positions.length} <small>positions</small>
            </p>
            <p className="stat__small">
              President to {student.college} Governor · {candidateCount} candidates
            </p>
          </div>
        </div>

        <section className="upcoming" aria-labelledby="up-title">
          <div className="upcoming__head">
            <h2 id="up-title">Upcoming</h2>
            <Link to="/not-open" className="link">
              See all
            </Link>
          </div>
          <ul className="card upcoming__list">
            {upcoming.map((u) => (
              <li key={u.title}>
                <span className="date">
                  <small>{u.month}</small>
                  {u.day}
                </span>
                <span>
                  <b>{u.title}</b>
                  <small>{u.detail}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {!voted && (
        <Link to="/verify" className="fab" aria-label="Start voting">
          <Icon name="check" size={28} stroke={2.4} />
        </Link>
      )}
      <TabBar />
    </PhoneFrame>
  );
}
