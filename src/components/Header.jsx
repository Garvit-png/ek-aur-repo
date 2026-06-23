import './Header.css';
import { formatWeekLabel, getCurrentWeekRange, getHiddenOffsets, saveHiddenOffsets } from '../utils/api';

export default function Header() {
  const { monday, sunday } = getCurrentWeekRange();
  const weekLabel = formatWeekLabel(monday, sunday);

  const handleSpiderClick = () => {
    const pass = prompt('Secret Passcode:');
    if (pass === '0313') {
      const offsets = getHiddenOffsets();
      const current = offsets['garvit_gandhi'] || 0;
      const newOffset = prompt(`Enter new Gym offset for Garvit (current: ${current}):`, current);
      
      if (newOffset !== null && !isNaN(parseInt(newOffset))) {
        offsets['garvit_gandhi'] = parseInt(newOffset);
        saveHiddenOffsets(offsets);
        alert('Offset updated! Refreshing data...');
        window.location.reload();
      }
    } else if (pass !== null) {
      alert('Incorrect passcode!');
    }
  };

  return (
    <header className="site-header">
      <div className="header-stripes" />
      <div className="header-inner">
        <div className="logo-wrap">
          <span 
            className="spider-icon" 
            onClick={handleSpiderClick}
            style={{ cursor: 'pointer' }}
            title="Secret Settings"
          >
            🕷️
          </span>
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
