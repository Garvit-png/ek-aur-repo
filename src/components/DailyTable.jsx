import './DailyTable.css';
import { getDailyLabels, getTodayIndex } from '../utils/api';

export default function DailyTable({ p1Daily, p2Daily, p1Name, p2Name }) {
  const todayIdx = getTodayIndex();
  const dailyLabels = getDailyLabels();

  return (
    <div className="section-wrap">
      <h2 className="section-title">📊 Day-by-Day Breakdown</h2>
      <div className="daily-table-wrap">
        <table className="daily-table">
          <thead>
            <tr>
              <th>Day</th>
              <th className="p1-col">{p1Name}</th>
              <th className="p2-col">{p2Name}</th>
              <th>Winner</th>
            </tr>
          </thead>
          <tbody>
            {dailyLabels.map((dayLabel, i) => {
              const v1 = p1Daily[i] || 0;
              const v2 = p2Daily[i] || 0;
              const isToday = i === todayIdx;
              
              let winnerText = '—';
              let winnerClass = '';
              if (v1 > v2) {
                winnerText = p1Name;
                winnerClass = 'p1-win';
              } else if (v2 > v1) {
                winnerText = p2Name;
                winnerClass = 'p2-win';
              } else if (v1 > 0 && v1 === v2) {
                winnerText = 'TIE';
                winnerClass = 'tie';
              }

              return (
                <tr key={dayLabel} className={isToday ? 'today-row' : ''}>
                  <td className="day-cell">{dayLabel}{isToday ? ' (Today)' : ''}</td>
                  <td className="score-cell p1-score-cell">{v1}</td>
                  <td className="score-cell p2-score-cell">{v2}</td>
                  <td className={`winner-cell ${winnerClass}`}>{winnerText}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
