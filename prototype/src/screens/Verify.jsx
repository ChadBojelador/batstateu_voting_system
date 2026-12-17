import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { DEMO_OTP, student } from '../data/election.js';
import { useVoting } from '../state/VotingContext.jsx';
import './Verify.css';

const KEYS = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
];

export default function Verify() {
  const navigate = useNavigate();
  const { verify } = useVoting();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const type = (d) => {
    setError('');
    setCode((c) => (c.length < 6 ? c + d : c));
  };
  const erase = () => {
    setError('');
    setCode((c) => c.slice(0, -1));
  };
  const submit = () => {
    // Fake check: only the code "sent by email" works.
    if (code !== DEMO_OTP) {
      setError('That code doesn’t match. Check your email and try again.');
      return;
    }
    verify();
    navigate('/ballot/0');
  };

  return (
    <PhoneFrame>
      <div className="verify">
        <div className="topbar">
          <Link to="/home" className="icon-btn" aria-label="Back">
            <Icon name="back" size={22} stroke={2.2} />
          </Link>
          <span className="eyebrow">Step 1 of 3</span>
          <span style={{ width: 44 }} />
        </div>

        <div className="verify__body">
          <div>
            <h1 className="large-title">Enter your code</h1>
            <p className="sub">
              We sent a 6-digit code to <b>{student.email}</b>. It works once and expires in 10 minutes.
            </p>
          </div>

          <div className="otp" role="group" aria-label={`6-digit code, ${code.length} of 6 entered`}>
            {Array.from({ length: 6 }, (_, i) => (
              <span
                key={i}
                className={`otp__box ${i === code.length ? 'otp__box--next' : ''} ${error ? 'otp__box--bad' : ''}`}
              >
                {code[i] || ''}
              </span>
            ))}
          </div>
          {error && (
            <p className="verify__error" role="alert">
              {error}
            </p>
          )}
          <p className="verify__resend">
            Didn’t get it?{' '}
            <button type="button" className="link plain">
              Resend in 0:42
            </button>
          </p>
          <button type="button" className="btn btn-primary" disabled={code.length < 6} onClick={submit}>
            Continue to ballot
          </button>
        </div>

        <div className="keyboard">
          <button
            type="button"
            className="keyboard__suggest"
            onClick={() => {
              setError('');
              setCode(DEMO_OTP);
            }}
          >
            <small>From Mail</small>
            <span className="mono">{DEMO_OTP}</span>
          </button>
          <div className="keys">
            {KEYS.map(([n, sub]) => (
              <button key={n} type="button" className="key" aria-label={n} onClick={() => type(n)}>
                <span>{n}</span>
                <small>{sub}</small>
              </button>
            ))}
            <span />
            <button type="button" className="key" aria-label="0" onClick={() => type('0')}>
              <span>0</span>
            </button>
            <button type="button" className="key key--plain" onClick={erase} aria-label="Delete">
              ⌫
            </button>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}
