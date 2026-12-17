import { useEffect, useRef, useState } from 'react';
import './HoldButton.css';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * A button you press and hold to confirm, so a vote is never sent by a
 * stray tap. Releasing early cancels. Keyboard (Enter/Space) and reduced
 * motion confirm at once, since holding is a motor and motion hurdle.
 */
export default function HoldButton({ duration = 1000, onConfirm, children, holdingLabel = 'Keep holding…' }) {
  const [progress, setProgress] = useState(0);
  const frame = useRef(0);
  const started = useRef(0);
  const done = useRef(false);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const confirm = () => {
    if (done.current) return;
    done.current = true;
    cancelAnimationFrame(frame.current);
    setProgress(1);
    onConfirm();
  };

  const tick = (t) => {
    const p = Math.min(1, (t - started.current) / duration);
    setProgress(p);
    if (p >= 1) confirm();
    else frame.current = requestAnimationFrame(tick);
  };

  const start = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (prefersReducedMotion()) return confirm();
    started.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (done.current) return;
    cancelAnimationFrame(frame.current);
    setProgress(0);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      confirm();
    }
  };

  return (
    <button
      type="button"
      className="hold"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="hold__fill" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <span className="hold__label">{progress > 0 && progress < 1 ? holdingLabel : children}</span>
    </button>
  );
}
