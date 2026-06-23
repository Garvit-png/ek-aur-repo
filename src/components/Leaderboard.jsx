import './Leaderboard.css';

export default function Leaderboard({ p1Name, p2Name, p1Avatar, p2Avatar, p1LC, p2LC, p1CF, p2CF, historyStats }) {
  
  // Sort LC
  const lcData = [
    { name: p1Name, avatar: p1Avatar, val: p1LC },
    { name: p2Name, avatar: p2Avatar, val: p2LC }
  ].sort((a, b) => b.val - a.val);

  // Sort CF
  const cfData = [
    { name: p1Name, avatar: p1Avatar, val: p1CF },
    { name: p2Name, avatar: p2Avatar, val: p2CF }
  ].sort((a, b) => b.val - a.val);

  // Sort Wins
  const winsData = [
    { name: p1Name, avatar: p1Avatar, val: historyStats.p1Wins },
    { name: p2Name, avatar: p2Avatar, val: historyStats.p2Wins }
  ].sort((a, b) => b.val - a.val);

  const renderBoard = (title, icon, data, colorClass) => (
    <div className={`leaderboard-card ${colorClass}`}>
      <div className="lb-header">
        <span className="lb-icon">{icon}</span>
        <h3>{title}</h3>
      </div>
      <div className="lb-entries">
        {data.map((item, idx) => (
          <div className="lb-entry" key={item.name + idx}>
            <div className={`lb-rank ${idx === 0 ? 'gold' : 'silver'}`}>#{idx + 1}</div>
            <img src={item.avatar} alt="" className="lb-avatar" />
            <div className="lb-name">{item.name}</div>
            <div className="lb-count">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="section-wrap">
      <h2 className="section-title">🏆 Leaderboards</h2>
      <div className="leaderboard-row">
        {renderBoard('LeetCode Total', '🟨', lcData, 'lc-leaderboard')}
        {renderBoard('Codeforces Total', '🔵', cfData, 'cf-leaderboard')}
        {renderBoard('Weekly Wins', '👑', winsData, 'wins-leaderboard')}
      </div>
    </div>
  );
}
