'use client';

import { useEffect, useState } from 'react';
import { getStatsData, StatsData, clearStatsData } from '../../lib/stats-utils';
import StatsChart from '../../components/StatsChart';

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    setStats(getStatsData());
  }, []);

  const handleClearData = () => {
    if (confirm("정말로 모든 통계 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      clearStatsData();
      setStats(getStatsData()); // UI 즉시 업데이트
    }
  };

  if (!stats) {
    return <div className="container mx-auto p-4"><p>통계 데이터를 불러오는 중...</p></div>;
  }

  const totalSessions = stats.sessions.length;
  const totalChars = stats.sessions.reduce((sum, s) => sum + s.charCount, 0);

  return (
    <div className="container mx-auto p-4 text-gray-900 dark:text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">통계</h1>
        <button 
          onClick={handleClearData}
          className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          데이터 초기화
        </button>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">최근 7일 추이</h2>
        <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
          <StatsChart sessions={stats.sessions} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-2xl font-semibold mb-4">모드별 최고 기록</h2>
          <div className="space-y-4">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <h3 className="font-bold text-lg">단어 스프린트</h3>
              {stats.bestScores.sprint ? (
                <p className="text-xl">{stats.bestScores.sprint.wpm} WPM (정확도 {stats.bestScores.sprint.accuracy}%)</p>
              ) : (
                <p>기록 없음</p>
              )}
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <h3 className="font-bold text-lg">정확도 챌린지</h3>
              {stats.bestScores.accuracy ? (
                <p className="text-xl">{stats.bestScores.accuracy.wpm} WPM (정확도 {stats.bestScores.accuracy.accuracy}%)</p>
              ) : (
                <p>기록 없음</p>
              )}
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">누적 통계</h2>
          <div className="space-y-4">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <h3 className="font-bold text-lg">총 연습 세션</h3>
              <p className="text-2xl">{totalSessions}회</p>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <h3 className="font-bold text-lg">총 입력 글자 수</h3>
              <p className="text-2xl">{totalChars.toLocaleString()}자</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
