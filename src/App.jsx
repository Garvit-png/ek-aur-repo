import { useState, useEffect } from 'react';
import './App.css';

// Components
import GlitchBackground from './components/GlitchBackground';
import Header from './components/Header';
import ConfigPanel from './components/ConfigPanel';
import LoadingScreen from './components/LoadingScreen';
import PlayerCard from './components/PlayerCard';
import ScoreBoard from './components/ScoreBoard';
import BarChart from './components/BarChart';
import Leaderboard from './components/Leaderboard';
import RecordHistory from './components/RecordHistory';
import DailyTable from './components/DailyTable';

// Utils
import {
  fetchLeetCodeProfile,
  fetchCFProfile,
  fetchCFSubmissions,
  countLCWeekly,
  getCurrentWeekRange,
  formatWeekLabel,
} from './utils/api';
import {
  saveConfig,
  loadConfig,
  recordWeekResult,
  getHistory,
  calcWins,
} from './utils/storage';

function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const [p1Data, setP1Data] = useState(null);
  const [p2Data, setP2Data] = useState(null);

  const [history, setHistory] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);

  // Confetti
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const loadedCfg = loadConfig();
    if (loadedCfg) {
      setConfig(loadedCfg);
    }
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (config?.isLocked && !p1Data && !p2Data && !loading) {
      fetchData(config);
    }
  }, [config]); // We use a second useEffect so fetchData is defined, but we ensure we only call it once using state checks.

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fireConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);
  };

  const handleStartBattle = async (newConfig) => {
    saveConfig(newConfig);
    setConfig(newConfig);
    await fetchData(newConfig);
  };

  const handleRefresh = async () => {
    if (!config) return;
    await fetchData(config);
    triggerToast('Data Refreshed! ⚡');
  };

  const fetchData = async (cfg) => {
    setLoading(true);
    setLoadProgress(10);

    try {
      // P1 LC
      const p1LCProfile = await fetchLeetCodeProfile(cfg.p1LC);
      setLoadProgress(25);
      const p1LCWeek = countLCWeekly(p1LCProfile?.calendar);
      setLoadProgress(40);

      // P1 CF
      const p1CFProfile = await fetchCFProfile(cfg.p1CF);
      const p1CFSubs = await fetchCFSubmissions(cfg.p1CF);
      setLoadProgress(55);

      // P2 LC
      const p2LCProfile = await fetchLeetCodeProfile(cfg.p2LC);
      setLoadProgress(70);
      const p2LCWeek = countLCWeekly(p2LCProfile?.calendar);
      setLoadProgress(85);

      // P2 CF
      const p2CFProfile = await fetchCFProfile(cfg.p2CF);
      const p2CFSubs = await fetchCFSubmissions(cfg.p2CF);
      setLoadProgress(100);

      const p1Obj = {
        lcTotal: p1LCProfile?.totalSolved || 0,
        lcWeek: p1LCWeek.weekTotal,
        lcDaily: p1LCWeek.daily,
        cfTotal: p1CFSubs.allTimeSolved,
        cfWeek: p1CFSubs.weekTotal,
        cfDaily: p1CFSubs.daily,
        avatar: cfg.p1Avatar || p1LCProfile?.avatar || p1CFProfile?.avatar || '',
      };
      const p1TotalWeek = p1Obj.lcWeek + p1Obj.cfWeek;
      p1Obj.totalWeek = p1TotalWeek;

      const p2Obj = {
        lcTotal: p2LCProfile?.totalSolved || 0,
        lcWeek: p2LCWeek.weekTotal,
        lcDaily: p2LCWeek.daily,
        cfTotal: p2CFSubs.allTimeSolved,
        cfWeek: p2CFSubs.weekTotal,
        cfDaily: p2CFSubs.daily,
        avatar: cfg.p2Avatar || p2LCProfile?.avatar || p2CFProfile?.avatar || '',
      };
      const p2TotalWeek = p2Obj.lcWeek + p2Obj.cfWeek;
      p2Obj.totalWeek = p2TotalWeek;

      setP1Data(p1Obj);
      setP2Data(p2Obj);

      // Record History logic (if Sunday end of day, but we just record whenever refreshed for now)
      // Real app might check if week is over. Here we just record current state.
      const { monday, sunday } = getCurrentWeekRange();
      const wLabel = formatWeekLabel(monday, sunday);
      let winner = 'tie';
      if (p1TotalWeek > p2TotalWeek) winner = 'p1';
      if (p2TotalWeek > p1TotalWeek) winner = 'p2';

      recordWeekResult({
        weekLabel: wLabel,
        p1Total: p1TotalWeek,
        p2Total: p2TotalWeek,
        p1LC: p1Obj.lcWeek,
        p1CF: p1Obj.cfWeek,
        p2LC: p2Obj.lcWeek,
        p2CF: p2Obj.cfWeek,
        winner,
      });
      setHistory(getHistory());

      if (winner !== 'tie') fireConfetti();

    } catch (e) {
      console.error(e);
      triggerToast('Error fetching data');
    }

    setTimeout(() => {
      setLoading(false);
      setLoadProgress(0);
    }, 500);
  };

  const isBattleReady = p1Data && p2Data;
  const stats = calcWins(history);

  // Combine Daily totals for chart/table
  const p1DailyCombined = p1Data ? p1Data.lcDaily.map((v, i) => v + p1Data.cfDaily[i]) : [0,0,0,0,0,0,0];
  const p2DailyCombined = p2Data ? p2Data.lcDaily.map((v, i) => v + p2Data.cfDaily[i]) : [0,0,0,0,0,0,0];

  const p1WeekWinner = isBattleReady && p1Data.totalWeek > p2Data.totalWeek;
  const p2WeekWinner = isBattleReady && p2Data.totalWeek > p1Data.totalWeek;

  return (
    <>
      <GlitchBackground />
      <Header />

      <main className="main-content">
        {!isBattleReady && (
          <ConfigPanel onStart={handleStartBattle} initialConfig={config} />
        )}

        {isBattleReady && (
          <section className="battle-arena">
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <button 
                onClick={() => {
                  setP1Data(null); 
                  setP2Data(null); 
                  const newCfg = { ...config, isLocked: false };
                  setConfig(newCfg);
                  saveConfig(newCfg);
                }}
                className="refresh-btn"
                style={{ borderColor: 'rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}
              >
                ⚙️ EDIT PLAYERS
              </button>
            </div>
            
            <div className="players-row">
              <PlayerCard
                player="p1"
                name={config.p1Name}
                lcHandle={config.p1LC}
                cfHandle={config.p1CF}
                avatar={p1Data.avatar}
                lcCount={p1Data.lcWeek}
                cfCount={p1Data.cfWeek}
                total={p1Data.totalWeek}
                isWinner={p1WeekWinner}
              />

              <ScoreBoard
                p1Score={p1Data.totalWeek}
                p2Score={p2Data.totalWeek}
                onRefresh={handleRefresh}
                isBattleActive={true} // could check date if Sunday has passed
              />

              <PlayerCard
                player="p2"
                name={config.p2Name}
                lcHandle={config.p2LC}
                cfHandle={config.p2CF}
                avatar={p2Data.avatar}
                lcCount={p2Data.lcWeek}
                cfCount={p2Data.cfWeek}
                total={p2Data.totalWeek}
                isWinner={p2WeekWinner}
              />
            </div>

            <BarChart
              p1Daily={p1DailyCombined}
              p2Daily={p2DailyCombined}
              p1Name={config.p1Name}
              p2Name={config.p2Name}
            />

            <Leaderboard
              p1Name={config.p1Name}
              p2Name={config.p2Name}
              p1Avatar={p1Data.avatar}
              p2Avatar={p2Data.avatar}
              p1LC={p1Data.lcTotal}
              p2LC={p2Data.lcTotal}
              p1CF={p1Data.cfTotal}
              p2CF={p2Data.cfTotal}
              historyStats={stats}
            />

            <RecordHistory
              p1Name={config.p1Name}
              p2Name={config.p2Name}
              history={history}
              stats={stats}
            />

            <DailyTable
              p1Daily={p1DailyCombined}
              p2Daily={p2DailyCombined}
              p1Name={config.p1Name}
              p2Name={config.p2Name}
            />
          </section>
        )}
      </main>

      {loading && <LoadingScreen progress={loadProgress} />}

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>

      {showConfetti && (
        <div className="confetti-container">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}vw`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#E01B24', '#F5C400', '#1C6EF3', '#00E5FF'][Math.floor(Math.random() * 4)],
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default App;
