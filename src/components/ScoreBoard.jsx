import './ScoreBoard.css';

import { getCurrentWeekRange, formatWeekLabel } from '../utils/api';

export default function ScoreBoard({ p1Score, p2Score, onRefresh, isBattleActive }) {
  const { monday, sunday } = getCurrentWeekRange();
  const weekLabel = formatWeekLabel(monday, sunday);

  let statusText = 'BATTLE IN PROGRESS';
  if (isBattleActive === false) statusText = 'FINAL RESULTS';
  
  return (
    <div className="score-center">
      <div className="score-display">
        <span className="score-num p1-score number-pop" key={`p1-${p1Score}`}>
          {p1Score}
        </span>
        <span className="score-sep">—</span>
        <span className="score-num p2-score number-pop" key={`p2-${p2Score}`}>
          {p2Score}
        </span>
      </div>
      
      <div className="week-winner-tag">
        {statusText} <br/>
        <span style={{ fontSize: '0.65rem', opacity: 0.8, letterSpacing: '1px' }}>({weekLabel})</span>
      </div>
      
      <button className="refresh-btn" onClick={onRefresh}>
        🔄 REFRESH
      </button>
    </div>
  );
}
