'use client';

import { useEffect, useMemo, useState } from 'react';
import { TypingEngine, TypingState } from '../../lib/typing-engine';
import { getSentences, Sentence, LENGTH_FILTERS, getDifficulty } from '../../lib/sentence-utils';
import CustomTextModal from '../../components/CustomTextModal';
import { useSettings } from '../../context/SettingsContext';
import { saveSessionData } from '../../lib/stats-utils';

export default function PracticePage() {
  const { fontSize, lineHeight, fontFamily } = useSettings();
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [sentences, setSentences] = useState<Sentence[]>(() => getSentences({}));
  const [showFilters, setShowFilters] = useState(false);
  const [isCustomTextModalOpen, setIsCustomTextModalOpen] = useState(false);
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
      const currentStats = engine.getStats();
      setStats({ ...currentStats });

      if (engine.isFinished()) {
        saveSessionData({
          wpm: currentStats.wpm,
          accuracy: currentStats.accuracy,
          charCount: currentSentence.text.length,
          mode: 'practice',
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine, currentSentence.text.length]);

  const applyFilters = () => {
    const filteredSentences = getSentences({
      length: lengthFilters,
      difficulty: difficultyFilters,
    });
    setSentences(filteredSentences.length > 0 ? filteredSentences : getSentences({}));
    setCurrentSentenceIndex(0);
  };

  const handleApplyCustomText = (text: string) => {
    if (!text) return;
    const newSentence: Sentence = {
      text: text,
      length: text.length,
      difficulty: getDifficulty(text),
    };
    setSentences([newSentence]);
    setCurrentSentenceIndex(0);
  };

  const handleNextSentence = () => {
    if (engine.isFinished()) {
      if (currentSentenceIndex < sentences.length - 1) {
        setCurrentSentenceIndex(currentSentenceIndex + 1);
      } else {
        if (sentences.length > 1) {
          applyFilters();
        }
      }
    } else {
      // 문장 완성 전에 다음으로 넘어가려고 할 때
      alert("현재 문장을 먼저 완성해주세요.");
    }
  };

  const characters = useMemo(() => {
    return currentSentence.text.split('').map((char, index) => {
      const state = typingStates[index];
      let color = 'text-gray-400 dark:text-gray-500';
      if (state === 'correct') {
        color = 'text-green-500 dark:text-green-400';
      } else if (state === 'incorrect') {
        color = 'text-red-500 dark:text-red-400';
      }

      return (
        <span key={index} className={`${color} relative`}>
          {char}
          {index === cursorPosition && (
            <span className="absolute left-0 top-0 h-full w-px bg-black dark:bg-white animate-pulse" />
          )}
        </span>
      );
    });
  }, [currentSentence, typingStates, cursorPosition]);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">문장 필사</h1>
      
      <div className="mt-4 flex gap-2">
        <button onClick={() => setShowFilters(!showFilters)} className="text-sm text-blue-500">
          {showFilters ? '고급 설정 숨기기' : '고급 설정 표시'}
        </button>
        <button onClick={() => setIsCustomTextModalOpen(true)} className="text-sm text-green-500">
          커스텀 텍스트 사용
        </button>
      </div>
      
      {showFilters && (
        <div className="p-4 border rounded-md mt-2 bg-gray-50 dark:bg-gray-800">
          {/* 필터 옵션 UI 구현 예정 */}
        </div>
      )}

      <CustomTextModal
        isOpen={isCustomTextModalOpen}
        onClose={() => setIsCustomTextModalOpen(false)}
        onApply={handleApplyCustomText}
      />

      <div className={`mt-4 p-4 border rounded-md bg-gray-100 dark:bg-gray-800 text-${fontSize} leading-${lineHeight} font-${fontFamily}`}>
        {characters}
      </div>

      <div className="mt-4 flex justify-between items-center">
        <div className="flex gap-4">
          <div className="text-2xl">
            <span className="font-semibold">WPM:</span> {stats.wpm.toFixed(0)}
          </div>
          <div className="text-2xl">
            <span className="font-semibold">정확도:</span> {stats.accuracy.toFixed(1)}%
          </div>
        </div>
        <button 
          onClick={handleNextSentence}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
          disabled={!engine.isFinished()}
        >
          다음 문장
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm text-gray-500">정확도</h4>
            <p className="text-2xl font-bold">{stats.accuracy.toFixed(1)}%</p>
        </div>
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm text-gray-500">총 타수</h4>
            <p className="text-2xl font-bold">{stats.totalChars}</p>
        </div>
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm text-gray-500">오타</h4>
            <p className="text-2xl font-bold">{stats.mistakes}</p>
        </div>
        <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h4 className="text-sm text-gray-500">경과 시간</h4>
            <p className="text-2xl font-bold">{(stats.elapsedTime / 1000).toFixed(1)}s</p>
        </div>
      </div>
    </div>
  );
}
