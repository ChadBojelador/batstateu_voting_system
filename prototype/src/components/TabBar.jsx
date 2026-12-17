import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';
import './TabBar.css';

const TABS = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/verify', label: 'Ballot', icon: 'ballot' },
  { to: '/results', label: 'Results', icon: 'chart' },
  { to: '/', label: 'Profile', icon: 'user' },
];

/** Floating frosted-glass tab bar, iOS style. */
export default function TabBar() {
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t) => (
        <NavLink key={t.label} to={t.to} end className={({ isActive }) => `tab ${isActive ? 'tab--on' : ''}`}>
          <Icon name={t.icon} />
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
