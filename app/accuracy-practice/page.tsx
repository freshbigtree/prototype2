'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { TypingEngine, TypingState } from '../../lib/typing-engine';
import { getSentences, Sentence, LENGTH_FILTERS } from '../../lib/sentence-utils';
import Confetti from 'react-confetti';
import { addMistake } from '../../lib/mistake-deck';
import { recordKeyPress, KeyStats } from '../../lib/heatmap-data';

export default function AccuracyPracticePage() {
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [sentences, setSentences] = useState<Sentence[]>(() => getSentences({}));
  const [showFilters, setShowFilters] = useState(false);
  const [lengthFilters, setLengthFilters] = useState<Array<keyof typeof LENGTH_FILTERS>>([]);
  const [difficultyFilters, setDifficultyFilters] = useState<Array<'easy' | 'medium' | 'hard'>>([]);
  const [restartOnMistake, setRestartOnMistake] = useState(true);
  const [disableBackspace, setDisableBackspace] = useState(false);
  const [showBackspaceToast, setShowBackspaceToast] = useState(false);
  const [mistakePositions, setMistakePositions] = useState<{ index: number; char: string }[]>([]);
  const [isPerfect, setIsPerfect] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [sessionStats, setSessionStats] = useState<{ [key: string]: KeyStats }>({});

  const currentSentence = sentences[currentSentenceIndex];

  const [engine, setEngine] = useState(() => new TypingEngine(currentSentence.text));
  const [typingStates, setTypingStates] = useState<TypingState[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [stats, setStats] = useState(engine.getStats());

  const resetSentence = useCallback(() => {
    // Save current session stats before resetting
    if (Object.keys(sessionStats).length > 0) {
        sessionStorage.setItem('sessionHeatmap', JSON.stringify(sessionStats));
    }
    const newEngine = new TypingEngine(currentSentence.text);
    setEngine(newEngine);
    setTypingStates(newEngine.getTypingStates());
    setCursorPosition(newEngine.getCursorPosition());
    setStats(newEngine.getStats());
    setShowResult(false);
    setIsPerfect(false);
    setMistakePositions([]);
    setSessionStats({}); // Reset for new sentence
  }, [currentSentence.text, sessionStats]);

  useEffect(() => {
    resetSentence();
  }, [resetSentence]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (engine.isFinished()) return;

      let hasMistake = false;
      if (e.key === 'Backspace') {
        if (disableBackspace) {
          setShowBackspaceToast(true);
          setTimeout(() => setShowBackspaceToast(false), 2000);
          return;
        }
        engine.processBackspace();
      } else if (e.key.length === 1) {
        const correct = engine.processInput(e.key);
        hasMistake = !correct;
        recordKeyPress(e.key.toLowerCase(), hasMistake);

        // Update session stats
        setSessionStats(prev => {
            const newStats = {...prev};
            if (!newStats[e.key.toLowerCase()]) {
                newStats[e.key.toLowerCase()] = { totalPress: 0, errorPress: 0 };
            }
            newStats[e.key.toLowerCase()].totalPress++;
            if(hasMistake) newStats[e.key.toLowerCase()].errorPress++;
            return newStats;
        });

        if (hasMistake) {
            const currentWord = engine.getCurrentWord();
            if(currentWord) addMistake(currentWord, 'accuracy-practice');
        }

        if (hasMistake && disableBackspace) {
            setMistakePositions(prev => [...prev, { index: engine.getCursorPosition() - 1, char: e.key }]);
        }
      }

      if (restartOnMistake && hasMistake && !disableBackspace) {
        resetSentence();
        return;
      }
      
      setTypingStates([...engine.getTypingStates()]);
      setCursorPosition(engine.getCursorPosition());
      setStats({ ...engine.getStats() });

      if (engine.isFinished()) {
        const finalStats = engine.getStats();
        setIsPerfect(finalStats.mistakes === 0);
        setShowResult(true);
        sessionStorage.setItem('sessionHeatmap', JSON.stringify(sessionStats));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine, restartOnMistake, disableBackspace, resetSentence, sessionStats]);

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
    <div className="container mx-auto p-4 flex flex-col items-center">
       {isPerfect && showResult && <Confetti />} 
       {showBackspaceToast && (
        <div className="fixed bottom-10 right-10 bg-gray-800 text-white px-4 py-2 rounded-md shadow-lg">
            백스페이스는 비활성화되어 있습니다.
        </div>
       )}

      <h1 className="text-3xl font-bold mb-4">정확도 우선 모드</h1>
      
      <div className="w-full max-w-2xl">
        <div className="flex justify-end mb-2">
            <button onClick={() => setShowFilters(!showFilters)} className="text-sm text-blue-500">
            {showFilters ? '고급 설정 숨기기' : '고급 설정 표시'}
            </button>
        </div>
        {showFilters && (
          <div className="p-4 border rounded-md mt-2 bg-gray-50">
             <div className="mb-4">
                <h3 className="font-semibold">설정</h3>
                <label className="inline-flex items-center mr-4">
                    <input
                    type="checkbox"
                    checked={restartOnMistake}
                    onChange={() => setRestartOnMistake(!restartOnMistake)}
                    />
                    <span className="ml-2">오타 발생 시 재시작</span>
                </label>
                <label className="inline-flex items-center">
                    <input
                    type="checkbox"
                    checked={disableBackspace}
                    onChange={() => setDisableBackspace(!disableBackspace)}
                    />
                    <span className="ml-2">백스페이스 제한 (챌린지)</span>
                </label>
            </div>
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

      <div className="mt-4 text-3xl font-mono p-6 border rounded-md bg-gray-100 w-full max-w-2xl text-center tracking-wider">
        {characters}
      </div>

      {showResult && (
        <div className={`mt-8 p-6 border rounded-lg shadow-xl w-full max-w-2xl text-center ${isPerfect ? 'bg-green-100' : 'bg-red-100'}`}>
            <h2 className={`text-4xl font-bold ${isPerfect ? 'text-green-700' : 'text-red-700'}`}>
                {isPerfect ? "🎉 Perfect! 🎉" : "🤔 Not Perfect"}
            </h2>
            <p className="mt-2 text-gray-600">완벽하게 문장을 입력했습니다. 정말 대단해요!</p>
            {mistakePositions.length > 0 && !isPerfect && (
                <div className="mt-4">
                    <h3 className="font-semibold text-lg text-red-600">오타 위치:</h3>
                    <ul className="list-disc list-inside text-left">
                        {mistakePositions.map((mistake, i) => (
                            <li key={i}>
                                인덱스 {mistake.index}: '{currentSentence.text[mistake.index]}' 대신 '{mistake.char}' 입력
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
      )}

      <div className="mt-8 w-full max-w-2xl flex justify-between items-center">
         <div className="flex gap-4">
           <button onClick={resetSentence} className="px-6 py-3 bg-gray-200 rounded-md font-semibold">
                다시 시작
           </button>
         </div>
        <button onClick={handleNextSentence} className="px-6 py-3 bg-blue-500 text-white rounded-md font-semibold text-lg">
          다음 문장
        </button>
      </div>
    </div>
  );
}
