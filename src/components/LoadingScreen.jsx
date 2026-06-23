import './LoadingScreen.css';

export default function LoadingScreen({ progress = 0 }) {
  return (
    <div className="loading-screen">
      <div className="loading-spider">🕷️</div>
      <div className="loading-text glitch-text" data-text="FETCHING DATA...">
        FETCHING DATA...
      </div>
      <div className="loading-bar">
        <div className="loading-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="loading-sub">Swinging through APIs...</p>
    </div>
  );
}
