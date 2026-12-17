import { useState } from 'react';
import { Link } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { schedule } from '../data/election.js';
import './NotOpen.css';

const TAGS = { done: 'Closed', today: 'Your slot', next: '' };

/** What a voter sees before their college's voting slot opens. */
export default function NotOpen() {
  const [reminder, setReminder] = useState(false);

  return (
    <PhoneFrame time="5:42">
      <div className="notopen">
        <div className="topbar">
          <Link to="/home" className="icon-btn" aria-label="Back to home">
            <Icon name="back" size={22} stroke={2.2} />
          </Link>
        </div>
        <div className="notopen__body">
          <div>
            <h1 className="large-title">Not open yet</h1>
            <p className="sub">Colleges vote on different days so lines stay short. CICS opens today at 8:00 AM.</p>
          </div>

          <section className="countdown" aria-label="Your slot opens in 2 hours 17 minutes">
            <p>Your slot opens in</p>
            <div className="countdown__grid" aria-hidden="true">
              <div>
                <b className="mono">02</b>
                <small>hours</small>
              </div>
              <div>
                <b className="mono">17</b>
                <small>min</small>
              </div>
              <div>
                <b className="mono">36</b>
                <small>sec</small>
              </div>
            </div>
          </section>

          <section className="card timeline" aria-labelledby="tl-title">
            <h2 id="tl-title">Voting days by college</h2>
            <ol>
              {schedule.map((d) => (
                <li
                  key={d.college}
                  className={`tl tl--${d.state}`}
                  aria-current={d.state === 'today' ? 'date' : undefined}
                >
                  <span className="tl__dot" aria-hidden="true">
                    {d.state === 'done' && <Icon name="check" size={12} stroke={3.4} />}
                  </span>
                  <div className="tl__text">
                    <b>{d.college}</b>
                    <small>{d.when}</small>
                  </div>
                  <span className="tl__tag">{TAGS[d.state]}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="notopen__actions">
          <button
            type="button"
            className={`btn ${reminder ? 'btn-plain notopen__set' : 'btn-primary'}`}
            aria-pressed={reminder}
            onClick={() => setReminder((r) => !r)}
          >
            <Icon name={reminder ? 'check' : 'bell'} size={20} stroke={reminder ? 2.6 : 2.2} />
            {reminder ? 'Reminder set · tap to undo' : 'Remind me at 8:00 AM'}
          </button>
        </div>
      </div>
    </PhoneFrame>
  );
}
