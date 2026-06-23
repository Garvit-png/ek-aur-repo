import './PlayerCard.css';

/**
 * Player card showing avatar, name, handles, and stats.
 * Props: player = 'p1'|'p2', name, lcHandle, cfHandle, avatar,
 *        lcCount, cfCount, total, isWinner
 */
export default function PlayerCard({
  player,
  name,
  lcHandle,
  cfHandle,
  avatar,
  lcCount,
  cfCount,
  total,
  isWinner,
}) {
  const isP1 = player === 'p1';
  const defaultAvatar = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${name || 'hero'}&backgroundColor=transparent`;

  return (
    <div className={`player-card ${isP1 ? 'p1-card' : 'p2-card'}`}>
      <div className={`card-glow ${isP1 ? 'p1-glow' : 'p2-glow'}`} />

      {/* Corner decoration */}
      <div className="card-corner top-left" />
      <div className="card-corner top-right" />
      <div className="card-corner bottom-left" />
      <div className="card-corner bottom-right" />

      {/* Avatar */}
      <div className={`player-avatar-frame ${isP1 ? 'p1-frame' : 'p2-frame'}`}>
        <img
          src={avatar || defaultAvatar}
          alt={name}
          className="player-avatar-display"
          onError={(e) => { e.target.src = defaultAvatar; }}
        />
        <div className={`avatar-ring ${isP1 ? 'p1-ring' : 'p2-ring'}`} />
        {isWinner && <div className="crown-badge">👑</div>}
      </div>

      <h2 className={`player-name ${isP1 ? 'p1-name' : 'p2-name'}`}>{name}</h2>

      <div className="player-handles">
        {lcHandle && <span className="handle-badge lc-badge">LC: {lcHandle}</span>}
        {cfHandle && <span className="handle-badge cf-badge">CF: {cfHandle}</span>}
      </div>

      <div className="player-stats-grid">
        <div className="stat-box lc-stat">
          <div className="stat-label">🟨 LeetCode</div>
          <div className="stat-value">{lcCount}</div>
          <div className="stat-sub">this week</div>
        </div>
        <div className="stat-box cf-stat">
          <div className="stat-label">🔵 Codeforces</div>
          <div className="stat-value">{cfCount}</div>
          <div className="stat-sub">this week</div>
        </div>
        <div className="stat-box total-stat">
          <div className="stat-label">💥 TOTAL</div>
          <div className="stat-value big-stat">{total}</div>
          <div className="stat-sub">combined</div>
        </div>
      </div>
    </div>
  );
}
