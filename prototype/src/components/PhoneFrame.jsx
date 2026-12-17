import './PhoneFrame.css';

/**
 * Draws an iPhone-style frame on desktop so the prototype reads like the
 * phone app it is. On a real phone (narrow screens) the frame, fake status
 * bar and home indicator are hidden and the screen fills the viewport.
 */
export default function PhoneFrame({ children, dark = false, time = '9:41' }) {
  return (
    <div className="stage">
      <div className={`phone ${dark ? 'phone--dark' : ''}`}>
        <div className="statusbar" aria-hidden="true">
          <span>{time}</span>
          <span className="island" />
          <svg width="72" height="13" viewBox="0 0 72 13" fill="currentColor">
            <rect x="0" y="8" width="3" height="4" rx="1" />
            <rect x="5" y="6" width="3" height="6" rx="1" />
            <rect x="10" y="3" width="3" height="9" rx="1" />
            <rect x="15" y="0" width="3" height="12" rx="1" />
            <path d="M30 4.6a10 10 0 0 1 13 0l-1.5 1.6a8 8 0 0 0-10 0zM33 7.6a5.5 5.5 0 0 1 7 0L36.5 11.5z" />
            <rect x="48.5" y="1" width="20" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45" />
            <rect x="50.5" y="3" width="14" height="7" rx="1.5" />
          </svg>
        </div>
        <div className="screen">{children}</div>
        <span className="home-indicator" aria-hidden="true" />
      </div>
    </div>
  );
}
