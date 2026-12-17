import { useState } from 'react';
import PhoneFrame from '../components/PhoneFrame.jsx';
import TabBar from '../components/TabBar.jsx';
import { election, results } from '../data/election.js';
import './Results.css';

function Bar({ pct, muted = false, label }) {
  return (
    <div className="rbar" role="img" aria-label={label}>
      <span style={{ width: `${pct}%` }} className={muted ? 'rbar--muted' : ''} />
    </div>
  );
}

export default function Results() {
  const [tab, setTab] = useState('winners');
  const turnout = Math.round((results.totalVotes / results.eligible) * 100);

  return (
    <PhoneFrame>
      <main className="results">
        <div>
          <h1 className="results__title">Results</h1>
          <p className="sub">
            {election.shortTitle} · {results.updated}
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Results view">
          {[
            ['winners', 'Winners'],
            ['turnout', 'Turnout'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'on' : ''}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'winners' ? (
          <>
            <section className="card rcard" aria-labelledby="pres">
              <div className="rcard__head">
                <h2 id="pres">President</h2>
                <small>{results.totalVotes.toLocaleString()} votes</small>
              </div>
              {results.president.map((c) => (
                <div key={c.name} className="rrow">
                  <div className="rrow__top">
                    <span className={c.winner ? 'strong' : ''}>{c.name}</span>
                    <span className="rrow__right">
                      {c.winner && <span className="winner">WINNER</span>}
                      <b className="mono">{c.pct}%</b>
                    </span>
                  </div>
                  <Bar pct={c.pct} muted={!c.winner} label={`${c.name}, ${c.pct} percent`} />
                </div>
              ))}
            </section>
            <ul className="card rlist" aria-label="Other positions">
              {results.others.map((o) => (
                <li key={o.position}>
                  <div>
                    <small>{o.position}</small>
                    <b>{o.winner}</b>
                  </div>
                  <span className="mono">{o.pct}%</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <section className="turnout">
              <div>
                <p>Campus turnout</p>
                <b>{turnout}%</b>
              </div>
              <p>
                {results.totalVotes.toLocaleString()} of
                <br />
                {results.eligible.toLocaleString()} students
              </p>
            </section>
            <section className="card rcard" aria-labelledby="byc">
              <h2 id="byc">By college</h2>
              {results.byCollege.map((c) => (
                <div key={c.college} className="rrow">
                  <div className="rrow__top">
                    <span className="strong">{c.college}</span>
                    <b className="mono">{c.pct}%</b>
                  </div>
                  <Bar pct={c.pct} label={`${c.college}, ${c.pct} percent turnout`} />
                </div>
              ))}
            </section>
          </>
        )}
      </main>
      <TabBar />
    </PhoneFrame>
  );
}
