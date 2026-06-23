import './Header.css';
import { formatWeekLabel, getCurrentWeekRange } from '../utils/api';

export default function Header() {
  const { monday, sunday } = getCurrentWeekRange();
  const weekLabel = formatWeekLabel(monday, sunday);

  return (
    <header className="site-header">
      <div className="header-stripes" />
      <div className="header-inner">
        <div className="logo-wrap">
          <span className="spider-icon">🕷️</span>
          <h1 className="site-title glitch-text" data-text="CODE BATTLE ARENA">
            CODE BATTLE ARENA
          </h1>
          <span className="spider-icon reverse">🕸️</span>
        </div>
        <p className="site-subtitle">WEEKLY SHOWDOWN · MON → SUN · WHO CODES MORE? ⚡</p>
        <div className="week-badge">📅 {weekLabel}</div>
      </div>
    </header>
  );
}
