'use client';

import { useEffect, useState, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { TypingEngine, TypingState } from '../lib/typing-engine';
import Confetti from 'react-confetti';
import { addMistake } from '../lib/mistake-deck';
import { recordKeyPress } from '../lib/heatmap-data';

function SprintReview() {
  const searchParams = useSearchParams();
  const words = useMemo(() => searchParams.get('words') || '', [searchParams]);

  const [engine, setEngine] = useState(() => new TypingEngine(words));
  const [typingStates, setTypingStates] = useState<TypingState[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [stats, setStats] = useState(engine.getStats());
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [newMistakes, setNewMistakes] = useState<string[]>([]);

  const resetGame = useCallback(() => {
    const newEngine = new TypingEngine(words);
    setEngine(newEngine);
    setTypingStates(newEngine.getTypingStates());
    setCursorPosition(newEngine.getCursorPosition());
    setStats(newEngine.getStats());
    setIsFinished(false);
    setStartTime(null);
    setEndTime(null);
    setNewMistakes([]);
  }, [words]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;

      if (!startTime) {
        setStartTime(Date.now());
      }
      
      let hasNewMistake = false;
      if (e.key === 'Backspace') {
        engine.processBackspace();
      } else if (e.key.length === 1) {
        const correct = engine.processInput(e.key);
        recordKeyPress(e.key.toLowerCase(), !correct);
        if (!correct) {
          const currentWord = engine.getCurrentWord();
          if (currentWord && !newMistakes.includes(currentWord)) {
            hasNewMistake = true;
            setNewMistakes(prev => [...prev, currentWord]);
            addMistake(currentWord, 'sprint-review');
          }
        }
      }

      setTypingStates([...engine.getTypingStates()]);
      setCursorPosition(engine.getCursorPosition());
      setStats({ ...engine.getStats() });

      if (engine.isFinished()) {
        setEndTime(Date.now());
        setIsFinished(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine, isFinished, startTime, newMistakes]);

  const characters = useMemo(() => {
    return words.split('').map((char, index) => {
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
  }, [words, typingStates, cursorPosition]);

  const elapsedTime = startTime && endTime ? (endTime - startTime) / 1000 : 0;
  const wpm = isFinished ? (words.length / 5) / (elapsedTime / 60) : 0;

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      {isFinished && stats.mistakes === 0 && <Confetti />}

      <h1 className="text-3xl font-bold mb-4">복습 스프린트</h1>

      <div className="mt-4 text-2xl font-mono p-6 border rounded-md bg-gray-100 w-full max-w-4xl text-left tracking-wider leading-relaxed">
        {characters}
      </div>

      {isFinished && (
        <div className="mt-8 p-6 border rounded-lg shadow-xl w-full max-w-2xl text-center bg-yellow-100">
          <h2 className="text-3xl font-bold text-yellow-800">결과</h2>
          <div className="flex justify-around mt-4 text-xl">
            <p>WPM: <span className="font-bold">{wpm.toFixed(2)}</span></p>
            <p>정확도: <span className="font-bold">{stats.accuracy.toFixed(2)}%</span></p>
            <p>오타: <span className="font-bold">{stats.mistakes}</span></p>
          </div>
          {newMistakes.length > 0 && (
              <div className="mt-6">
                  <h3 className="font-semibold text-lg text-gray-700">이번 세션에서 추가된 오타:</h3>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                      {newMistakes.map((word, i) => (
                          <span key={i} className="bg-red-200 text-red-800 px-2 py-1 rounded-md">
                              {word}
                          </span>
                      ))}
                  </div>
              </div>
          )}
        </div>
      )}

      <div className="mt-8 w-full max-w-2xl flex justify-center">
        <button onClick={resetGame} className="px-8 py-4 bg-gray-200 rounded-md font-semibold text-xl">
          다시 시작
        </button>
      </div>
    </div>
  );
}

export default function SprintReviewPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SprintReview />
    </Suspense>
  )
}
