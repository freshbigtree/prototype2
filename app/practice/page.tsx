'use client';

import { useEffect, useMemo, useState } from 'react';
import { TypingEngine, TypingState } from '../../lib/typing-engine';

const targetText = 'The quick brown fox jumps over the lazy dog.';

export default function PracticePage() {
  const [engine, setEngine] = useState<TypingEngine | null>(null);
  const [typingStates, setTypingStates] = useState<TypingState[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [stats, setStats] = useState({
    wpm: 0,
    cpm: 0,
    accuracy: 100,
    errors: 0,
    elapsedTime: 0,
  });

  useEffect(() => {
    setEngine(new TypingEngine(targetText));
  }, []);

  useEffect(() => {
    if (!engine) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        engine.processBackspace();
      } else if (e.key.length === 1) {
        engine.processInput(e.key);
      }

      setTypingStates([...engine.getTypingStates()]);
      setCursorPosition(engine.getCursorPosition());
      setStats({ ...engine.getStats() });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine]);

  useEffect(() => {
    if (engine) {
      setTypingStates(engine.getTypingStates());
    }
  }, [engine]);

  const characters = useMemo(() => {
    return targetText.split('').map((char, index) => {
      const state = typingStates[index];
      let color = 'text-gray-400';
      if (state === 'correct') {
        color = 'text-green-500';
      } else if (state === 'incorrect') {
        color = 'text-red-500';
      }

      return (
        <span key={index} className={`${color} relative`}>
          {char}
          {index === cursorPosition && (
            <span className="absolute left-0 top-0 h-full w-px bg-black animate-pulse" />
          )}
        </span>
      );
    });
  }, [typingStates, cursorPosition]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">타자 연습</h1>
      <div className="mt-4 text-2xl font-mono p-4 border rounded-md bg-gray-100">
        {characters}
      </div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 border rounded-md text-center">
          <p className="text-sm text-gray-500">WPM</p>
          <p className="text-2xl font-bold">{stats.wpm}</p>
        </div>
        <div className="p-4 border rounded-md text-center">
          <p className="text-sm text-gray-500">CPM</p>
          <p className="text-2xl font-bold">{stats.cpm}</p>
        </div>
        <div className="p-4 border rounded-md text-center">
          <p className="text-sm text-gray-500">정확도</p>
          <p className="text-2xl font-bold">{stats.accuracy}%</p>
        </div>
        <div className="p-4 border rounded-md text-center">
          <p className="text-sm text-gray-500">시간</p>
          <p className="text-2xl font-bold">{stats.elapsedTime}s</p>
        </div>
      </div>
    </div>
  );
}
