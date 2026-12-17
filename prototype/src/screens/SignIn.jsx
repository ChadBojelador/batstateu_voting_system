import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import Icon from '../components/Icon.jsx';
import { student } from '../data/election.js';
import './SignIn.css';

export default function SignIn() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    navigate('/home');
  };

  return (
    <PhoneFrame dark>
      <div className="signin">
        <header className="signin__top">
          <span className="signin__logo">
            <Icon name="shieldCheck" size={34} />
          </span>
          <p className="signin__eyebrow">BatStateU Alangilan</p>
          <h1 className="signin__title">
            Your vote,
            <br />
            one tap away.
          </h1>
          <p className="signin__lead">
            Sign in with your student account to see your ballot and when your college votes.
          </p>
        </header>

        <form className="signin__form" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="sr">SR-Code</label>
            <input id="sr" className="mono" defaultValue={student.srCode} autoComplete="username" inputMode="numeric" />
          </div>
          <div className="field">
            <label htmlFor="pw">Password</label>
            <div className="field__wrap">
              <input
                id="pw"
                type={show ? 'text' : 'password'}
                defaultValue="password123"
                autoComplete="current-password"
              />
              <button type="button" className="field__show" onClick={() => setShow((v) => !v)} aria-pressed={show}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Sign in
          </button>
          <button type="submit" className="btn btn-tint">
            <Icon name="faceId" size={22} />
            Sign in with Face ID
          </button>
          <p className="signin__note">
            <Icon name="lock" size={20} />
            <span>
              Your ballot is secret. We record <b>that</b> you voted, never <b>who</b> you picked.
            </span>
          </p>
          <p className="signin__help">
            Trouble signing in?{' '}
            <Link to="/" className="link">
              Contact OSA
            </Link>
          </p>
        </form>
      </div>
    </PhoneFrame>
  );
}
