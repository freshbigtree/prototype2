'use client';

import { useState, useEffect } from 'react';
import { KeyboardHeatmap } from '../../components/KeyboardHeatmap';
import { getHeatmapData, aggregateKeyStats, DailyHeatmap, KeyStats } from '../../lib/heatmap-data';

export default function HeatmapPage() {
  const [activeTab, setActiveTab] = useState<'session' | '7days' | 'all'>('session');
  const [sessionStats, setSessionStats] = useState<{ [key: string]: KeyStats }>({});
  const [sevenDayStats, setSevenDayStats] = useState<{ [key: string]: KeyStats }>({});
  const [allTimeStats, setAllTimeStats] = useState<{ [key: string]: KeyStats }>({});

  useEffect(() => {
    // "이번 세션" 데이터는 타이핑 페이지에서 sessionStorage를 통해 전달받는다고 가정합니다.
    // 여기서는 임시로 빈 데이터를 사용합니다.
    const sessionDataRaw = sessionStorage.getItem('sessionHeatmap');
    if(sessionDataRaw) {
        setSessionStats(JSON.parse(sessionDataRaw));
    } 

    const data = getHeatmapData();
    const today = new Date();
    const sevenDaysAgo = new Date(today.setDate(today.getDate() - 7));

    const sevenDayRecords = data.dailyRecords.filter(r => new Date(r.date) >= sevenDaysAgo);
    setSevenDayStats(aggregateKeyStats(sevenDayRecords));
    setAllTimeStats(aggregateKeyStats(data.dailyRecords));
  }, []);

  const getStatsForTab = () => {
    switch (activeTab) {
      case 'session':
        return sessionStats;
      case '7days':
        return sevenDayStats;
      case 'all':
        return allTimeStats;
      default:
        return {};
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">오타 히트맵</h1>

      <div className="flex justify-center mb-4 border-b">
        <button 
            onClick={() => setActiveTab('session')} 
            className={`px-4 py-2 text-lg ${activeTab === 'session' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
          이번 세션
        </button>
        <button 
            onClick={() => setActiveTab('7days')} 
            className={`px-4 py-2 text-lg ${activeTab === '7days' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
          최근 7일
        </button>
        <button 
            onClick={() => setActiveTab('all')} 
            className={`px-4 py-2 text-lg ${activeTab === 'all' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
          전체
        </button>
      </div>

      <div className="mt-4 flex justify-center">
         <KeyboardHeatmap stats={getStatsForTab()} />
      </div>
    </div>
  );
}