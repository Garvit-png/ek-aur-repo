import './BarChart.css';
import { getDailyLabels, getTodayIndex } from '../utils/api';

export default function BarChart({ p1Daily, p2Daily, p1Name, p2Name }) {
  const todayIdx = getTodayIndex();
  const dailyLabels = getDailyLabels();

  const maxVal = Math.max(...p1Daily, ...p2Daily, 5); // at least 5 for scale

  return (
    <div className="section-wrap">
      <h2 className="section-title">📅 Daily Battle Chart</h2>
      <div className="chart-container">
        <div className="chart-legend">
          <span className="legend-dot p1-dot" />
          <span>{p1Name}</span>
          <span className="legend-dot p2-dot" />
          <span>{p2Name}</span>
        </div>

        <div className="bar-chart">
          {dailyLabels.map((dayLabel, i) => {
            const h1 = (p1Daily[i] / maxVal) * 100;
            const h2 = (p2Daily[i] / maxVal) * 100;
            const isToday = i === todayIdx;

            return (
              <div className="bar-group" key={dayLabel}>
                <div className={`bar-label ${isToday ? 'today-label' : ''}`}>{dayLabel}</div>
                <div className="bars">
                  <div
                    className="bar bar-p1"
                    style={{ height: `${Math.max(h1, 2)}%` }}
                    data-val={p1Daily[i]}
                  />
                  <div
                    className="bar bar-p2"
                    style={{ height: `${Math.max(h2, 2)}%` }}
                    data-val={p2Daily[i]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
