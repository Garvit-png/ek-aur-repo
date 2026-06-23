import './RecordHistory.css';

export default function RecordHistory({ p1Name, p2Name, history, stats }) {
  return (
    <div className="section-wrap">
      <h2 className="section-title">⚔️ All-Time Record</h2>
      
      <div className="record-display">
        <div className="record-side p1-record">
          <div className="record-name">{p1Name}</div>
          <div className="record-wins number-pop" key={stats.p1Wins}>{stats.p1Wins}</div>
          <div className="record-label">WINS</div>
        </div>
        
        <div className="record-divider">
          <div className="record-score-text">
            {stats.p1Wins} — {stats.p2Wins}
          </div>
          <div className="record-ties">{stats.ties} ties</div>
        </div>
        
        <div className="record-side p2-record">
          <div className="record-name">{p2Name}</div>
          <div className="record-wins number-pop" key={stats.p2Wins}>{stats.p2Wins}</div>
          <div className="record-label">WINS</div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="history-list">
          {history.map((h, i) => {
            let winClass = 'tie';
            let winnerText = 'Tie';
            if (h.winner === 'p1') {
              winClass = 'p1-win';
              winnerText = `${p1Name} won`;
            } else if (h.winner === 'p2') {
              winClass = 'p2-win';
              winnerText = `${p2Name} won`;
            }

            return (
              <div className={`history-entry ${winClass}`} key={i}>
                <div className="history-week">{h.weekLabel}</div>
                <div className="history-score">{h.p1Total} - {h.p2Total}</div>
                <div className="history-winner">{winnerText}</div>
              </div>
            );
          })}
        </div>
      )}
      {history.length === 0 && (
        <p style={{ textAlign: 'center', opacity: 0.5, marginTop: '1rem', fontFamily: 'var(--font-mono)' }}>
          NO PAST BATTLES RECORDED YET
        </p>
      )}
    </div>
  );
}
