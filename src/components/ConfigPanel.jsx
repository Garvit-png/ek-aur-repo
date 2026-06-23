import { useRef } from 'react';
import './ConfigPanel.css';

/**
 * Setup panel where users enter names, LeetCode/CF handles, and upload photos.
 * Props: onStart(config), initialConfig
 */
export default function ConfigPanel({ onStart, initialConfig }) {
  const p1NameRef = useRef(null);
  const p1LCRef = useRef(null);
  const p1CFRef = useRef(null);
  const p2NameRef = useRef(null);
  const p2LCRef = useRef(null);
  const p2CFRef = useRef(null);
  const p1ImgRef = useRef(null);
  const p2ImgRef = useRef(null);
  const p1AvatarPreviewRef = useRef(null);
  const p2AvatarPreviewRef = useRef(null);
  const isLockedRef = useRef(null);

  const handleAvatarChange = (e, previewRef) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (previewRef.current) {
        previewRef.current.src = ev.target.result;
        previewRef.current.classList.remove('hidden');
        previewRef.current.nextElementSibling?.classList.add('hidden');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStart = () => {
    const config = {
      p1Name: p1NameRef.current?.value || 'Player 1',
      p1LC: p1LCRef.current?.value || '',
      p1CF: p1CFRef.current?.value || '',
      p2Name: p2NameRef.current?.value || 'Player 2',
      p2LC: p2LCRef.current?.value || '',
      p2CF: p2CFRef.current?.value || '',
      p1Avatar: p1AvatarPreviewRef.current?.src || '',
      p2Avatar: p2AvatarPreviewRef.current?.src || '',
      isLocked: isLockedRef.current?.checked || false,
    };
    onStart(config);
  };

  return (
    <section className="config-section">
      <div className="config-card">
        <h2 className="section-title">🎮 Set Up Your Battle</h2>
        <div className="config-grid">
          {/* Player 1 */}
          <div className="player-config player1-config">
            <div className="player-avatar-upload p1-border">
              <img ref={p1AvatarPreviewRef} alt="Player 1" className="avatar-img hidden" />
              <div className="avatar-placeholder">
                <span>🕷️</span>
                <p>Upload Photo</p>
              </div>
              <input
                ref={p1ImgRef}
                type="file"
                accept="image/*"
                className="avatar-file-input"
                onChange={(e) => handleAvatarChange(e, p1AvatarPreviewRef)}
              />
            </div>
            <div className="player-fields">
              <label className="field-label">Player 1 Name</label>
              <input
                ref={p1NameRef}
                type="text"
                placeholder="Miles Morales"
                className="field-input p1-input"
                defaultValue={initialConfig?.p1Name || ''}
              />
              <label className="field-label">LeetCode Username</label>
              <input
                ref={p1LCRef}
                type="text"
                placeholder="leetcode_user"
                className="field-input p1-input"
                defaultValue={initialConfig?.p1LC || ''}
              />
              <label className="field-label">Codeforces Handle</label>
              <input
                ref={p1CFRef}
                type="text"
                placeholder="cf_handle"
                className="field-input p1-input"
                defaultValue={initialConfig?.p1CF || ''}
              />
            </div>
          </div>

          {/* VS */}
          <div className="vs-divider">
            <span className="vs-text">VS</span>
            <div className="lightning">⚡</div>
          </div>

          {/* Player 2 */}
          <div className="player-config player2-config">
            <div className="player-avatar-upload p2-border">
              <img ref={p2AvatarPreviewRef} alt="Player 2" className="avatar-img hidden" />
              <div className="avatar-placeholder">
                <span>🦸</span>
                <p>Upload Photo</p>
              </div>
              <input
                ref={p2ImgRef}
                type="file"
                accept="image/*"
                className="avatar-file-input"
                onChange={(e) => handleAvatarChange(e, p2AvatarPreviewRef)}
              />
            </div>
            <div className="player-fields">
              <label className="field-label">Player 2 Name</label>
              <input
                ref={p2NameRef}
                type="text"
                placeholder="Peter Parker"
                className="field-input p2-input"
                defaultValue={initialConfig?.p2Name || ''}
              />
              <label className="field-label">LeetCode Username</label>
              <input
                ref={p2LCRef}
                type="text"
                placeholder="leetcode_user"
                className="field-input p2-input"
                defaultValue={initialConfig?.p2LC || ''}
              />
              <label className="field-label">Codeforces Handle</label>
              <input
                ref={p2CFRef}
                type="text"
                placeholder="cf_handle"
                className="field-input p2-input"
                defaultValue={initialConfig?.p2CF || ''}
              />
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <label style={{ cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--yellow)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <input 
              type="checkbox" 
              ref={isLockedRef} 
              defaultChecked={initialConfig?.isLocked || false}
              style={{ width: '18px', height: '18px', accentColor: 'var(--red)' }}
            />
            🔒 LOCK THESE PLAYERS (Auto-start next time)
          </label>
        </div>

        <button className="battle-btn" onClick={handleStart}>
          <span className="btn-text">⚡ START BATTLE ⚡</span>
          <div className="btn-glitch" />
        </button>
      </div>
    </section>
  );
}
