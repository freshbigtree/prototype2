'use client';

import { useState, useEffect } from 'react';
import { getMistakeDeck, MistakeEntry } from '../../lib/mistake-deck';
import { useRouter } from 'next/navigation';

const TOP_N = 10;

export default function MistakeDeckPage() {
  const [deck, setDeck] = useState<MistakeEntry[]>([]);
  const router = useRouter();

  useEffect(() => {
    setDeck(getMistakeDeck().entries);
  }, []);

  const topMistakes = [...deck].sort((a, b) => b.count - a.count).slice(0, TOP_N);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayMistakes = deck.filter(entry => entry.lastSeen >= today.getTime());

  const startReview = () => {
    const words = deck.map(entry => entry.word).join(' ');
    // For simplicity, we'll pass the words as a query parameter.
    // In a real app, you might want to use a more robust state management solution.
    router.push(`/sprint-review?words=${encodeURIComponent(words)}`);
  };
  
  const startRandomReview = () => {
    const shuffled = [...deck].sort(() => 0.5 - Math.random());
    const words = shuffled.slice(0, 20).map(entry => entry.word).join(' ');
    router.push(`/sprint-review?words=${encodeURIComponent(words)}`);
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Mistake Deck</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-semibold mb-4">자주 틀린 단어 (Top {TOP_N})</h2>
          <div className="bg-white shadow rounded-lg p-4">
            {topMistakes.length > 0 ? (
              <ul>
                {topMistakes.map((entry, index) => (
                  <li key={index} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="font-medium">{entry.word}</span>
                    <span className="text-sm text-gray-500">({entry.count}번, {entry.sourceMode})</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gray-500">아직 틀린 단어가 없습니다.</p>}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">오늘 추가된 단어</h2>
          <div className="bg-white shadow rounded-lg p-4">
            {todayMistakes.length > 0 ? (
                <ul>
                    {todayMistakes.map((entry, index) => (
                    <li key={index} className="flex justify-between items-center py-2 border-b last:border-0">
                        <span className="font-medium">{entry.word}</span>
                        <span className="text-sm text-gray-500">({new Date(entry.lastSeen).toLocaleTimeString()})</span>
                    </li>
                    ))}
                </ul>
            ) : <p className="text-gray-500">오늘 새로 틀린 단어가 없습니다.</p>}
          </div>
        </div>
      </div>
      
      <div className="mt-12 text-center">
          <h2 className="text-2xl font-semibold mb-4">복습하기</h2>
          <div className="flex justify-center gap-4">
            <button 
                onClick={startReview} 
                disabled={deck.length === 0}
                className="px-8 py-4 bg-blue-500 text-white rounded-lg font-bold text-xl shadow-lg hover:bg-blue-600 transition disabled:bg-gray-400">
                전체 단어 복습 시작
            </button>
            <button 
                onClick={startRandomReview} 
                disabled={deck.length === 0}
                className="px-8 py-4 bg-green-500 text-white rounded-lg font-bold text-xl shadow-lg hover:bg-green-600 transition disabled:bg-gray-400">
                랜덤 단어 복습
            </button>
          </div>
      </div>
    </div>
  );
}
