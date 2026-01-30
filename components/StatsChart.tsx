'use client';

import { SessionData } from '../lib/stats-utils';

interface StatsChartProps {
  sessions: SessionData[];
}

// 지난 7일간의 날짜 배열 생성 (YYYY-MM-DD)
const getLast7Days = () => {
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
};

export default function StatsChart({ sessions }: StatsChartProps) {
  const last7Days = getLast7Days();
  
  const dailyAverage = last7Days.map(date => {
    const daySessions = sessions.filter(s => s.date === date);
    if (daySessions.length === 0) {
      return { date, wpm: 0, accuracy: 0 };
    }
    const totalWpm = daySessions.reduce((sum, s) => sum + s.wpm, 0);
    const totalAccuracy = daySessions.reduce((sum, s) => sum + s.accuracy, 0);
    return {
      date,
      wpm: totalWpm / daySessions.length,
      accuracy: totalAccuracy / daySessions.length,
    };
  });

  const maxWpm = Math.max(100, ...dailyAverage.map(d => d.wpm));

  if (sessions.length === 0) {
    return <div className="text-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">최근 7일간의 데이터가 없습니다.</div>;
  }

  const CHART_WIDTH = 500;
  const CHART_HEIGHT = 200;
  const PADDING = 20;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="min-w-[500px]">
        {/* Y축 (WPM) */}
        <text x="10" y="15" fontSize="12" fill="currentColor">WPM</text>
        {/* X축 (날짜) */}
        {dailyAverage.map((day, i) => (
          <text 
            key={day.date} 
            x={(CHART_WIDTH - PADDING * 2) / 6 * i + PADDING} 
            y={CHART_HEIGHT - 5} 
            fontSize="10" 
            fill="currentColor"
            textAnchor="middle"
          >
            {day.date.substring(5)}
          </text>
        ))}

        {/* WPM 라인 */}
        <polyline
          fill="none"
          stroke="#4ade80" // green-400
          strokeWidth="2"
          points={dailyAverage.map((day, i) => {
            const x = (CHART_WIDTH - PADDING * 2) / 6 * i + PADDING;
            const y = CHART_HEIGHT - PADDING - (day.wpm / maxWpm) * (CHART_HEIGHT - PADDING * 2);
            return `${x},${y}`;
          }).join(' ')}
        />
        
        {/* 정확도 라인 */}
        <polyline
          fill="none"
          stroke="#60a5fa" // blue-400
          strokeWidth="2"
          points={dailyAverage.map((day, i) => {
            const x = (CHART_WIDTH - PADDING * 2) / 6 * i + PADDING;
            const y = CHART_HEIGHT - PADDING - (day.accuracy / 100) * (CHART_HEIGHT - PADDING * 2);
            return `${x},${y}`;
          }).join(' ')}
        />

        {/* 데이터 포인트 */}
        {dailyAverage.map((day, i) => (
          <g key={i}>
            <circle 
              cx={(CHART_WIDTH - PADDING * 2) / 6 * i + PADDING} 
              cy={CHART_HEIGHT - PADDING - (day.wpm / maxWpm) * (CHART_HEIGHT - PADDING * 2)}
              r="3" 
              fill="#4ade80"
            />
            <circle 
              cx={(CHART_WIDTH - PADDING * 2) / 6 * i + PADDING} 
              cy={CHART_HEIGHT - PADDING - (day.accuracy / 100) * (CHART_HEIGHT - PADDING * 2)}
              r="3" 
              fill="#60a5fa"
            />
          </g>
        ))}
        
        <line x1={PADDING} y1={CHART_HEIGHT - PADDING} x2={CHART_WIDTH - PADDING} y2={CHART_HEIGHT - PADDING} stroke="currentColor" strokeWidth="1" />
      </svg>
      <div className="flex justify-center gap-4 mt-2 text-sm">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          <span>WPM</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
          <span>정확도 (%)</span>
        </div>
      </div>
    </div>
  );
}
