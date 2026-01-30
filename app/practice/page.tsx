'use client';

import { useEffect, useMemo, useState } from 'react';
import { TypingEngine, TypingState } from '../../lib/typing-engine';
import { getSentences, Sentence, LENGTH_FILTERS, getDifficulty } from '../../lib/sentence-utils';

export default function PracticePage() {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [sentences, setSentences] = useState<Sentence[]>(() => getSentences({}));
  const [showFilters, setShowFilters] = useState(false);
  const [lengthFilters, setLengthFilters] = useState<Array<keyof typeof LENGTH_FILTERS>>([]);
  const [difficultyFilters, setDifficultyFilters] = useState<Array<'easy' | 'medium' | 'hard'>>([]);

  const currentSentence = sentences[currentSentenceIndex];

  const [engine, setEngine] = useState(() => new TypingEngine(currentSentence.text));
  const [typingStates, setTypingStates] = useState<TypingState[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [stats, setStats] = useState(engine.getStats());

  useEffect(() => {
    const newEngine = new TypingEngine(currentSentence.text);
    setEngine(newEngine);
    setTypingStates(newEngine.getTypingStates());
    setCursorPosition(newEngine.getCursorPosition());
    setStats(newEngine.getStats());
  }, [currentSentence]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (engine.isFinished()) return;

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

  const applyFilters = () => {
    const filteredSentences = getSentences({
      length: lengthFilters,
      difficulty: difficultyFilters,
    });
    setSentences(filteredSentences.length > 0 ? filteredSentences : getSentences({}));
    setCurrentSentenceIndex(0);
  };

  const handleNextSentence = () => {
    if (currentSentenceIndex < sentences.length - 1) {
      setCurrentSentenceIndex(currentSentenceIndex + 1);
    } else {
      // Optionally reshuffle or loop
      setCurrentSentenceIndex(0);
    }
  };

  const characters = useMemo(() => {
    return currentSentence.text.split('').map((char, index) => {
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
  }, [currentSentence, typingStates, cursorPosition]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">문장 필사</h1>
      
      <div className="mt-4">
        <button onClick={() => setShowFilters(!showFilters)} className="text-sm text-blue-500">
          {showFilters ? '고급 설정 숨기기' : '고급 설정 표시'}
        </button>
        {showFilters && (
          <div className="p-4 border rounded-md mt-2 bg-gray-50">
            <div className="mb-4">
              <h3 className="font-semibold">길이</h3>
              {Object.keys(LENGTH_FILTERS).map(key => (
                <label key={key} className="inline-flex items-center mr-4">
                  <input
                    type="checkbox"
                    checked={lengthFilters.includes(key as any)}
                    onChange={() => {
                      const newFilters = lengthFilters.includes(key as any)
                        ? lengthFilters.filter(f => f !== key)
                        : [...lengthFilters, key as any];
                      setLengthFilters(newFilters);
                    }}
                  />
                  <span className="ml-2">{key}</span>
                </label>
              ))}
            </div>
            <div className="mb-4">
              <h3 className="font-semibold">난이도</h3>
              {['easy', 'medium', 'hard'].map(level => (
                <label key={level} className="inline-flex items-center mr-4">
                  <input
                    type="checkbox"
                    checked={difficultyFilters.includes(level as any)}
                    onChange={() => {
                      const newFilters = difficultyFilters.includes(level as any)
                        ? difficultyFilters.filter(f => f !== level)
                        : [...difficultyFilters, level as any];
                      setDifficultyFilters(newFilters);
                    }}
                  />
                  <span className="ml-2">{level}</span>
                </label>
              ))}
            </div>
            <button onClick={applyFilters} className="px-4 py-2 bg-blue-500 text-white rounded-md">
              필터 적용
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 text-2xl font-mono p-4 border rounded-md bg-gray-100">
        {characters}
      </div>

      <div className="mt-4 flex justify-between items-center">
        <div className="flex gap-4">
          <div className="p-4 border rounded-md text-center">
            <p className="text-sm text-gray-500">길이</p>
            <p className="text-2xl font-bold">{currentSentence.length}</p>
          </div>
          <div className="p-4 border rounded-md text-center">
            <p className="text-sm text-gray-500">난이도</p>
            <p className="text-2xl font-bold capitalize">{currentSentence.difficulty}</p>
          </div>
        </div>
        <button onClick={handleNextSentence} className="px-6 py-3 bg-green-500 text-white rounded-md font-semibold">
          다음 문장
        </button>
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
