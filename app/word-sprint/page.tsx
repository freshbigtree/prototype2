'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  WORDS,
  getRandomWords,
  addToMistakeDeck,
  SprintResult
} from '../../lib/word-sprint-utils';

const TIME_OPTIONS = [30, 60, 120];

export default function WordSprintPage() {
  const [timeLimit, setTimeLimit] = useState(60);
  const [words, setWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [sprintStarted, setSprintStarted] = useState(false);
  const [results, setResults] = useState<SprintResult | null>(null);
  const [mistypedWords, setMistypedWords] = useState<string[]>([]);
  const [correctWordCount, setCorrectWordCount] = useState(0);

  const resetSprint = useCallback(() => {
    setWords(getRandomWords(50)); // Get a batch of words
    setCurrentWordIndex(0);
    setInputValue('');
    setIsFinished(false);
    setTimeLeft(timeLimit);
    setSprintStarted(false);
    setResults(null);
    setMistypedWords([]);
    setCorrectWordCount(0);
  }, [timeLimit]);

  useEffect(() => {
    resetSprint();
  }, [resetSprint]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (sprintStarted && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) {
      endSprint();
    }
    return () => clearTimeout(timer);
  }, [sprintStarted, timeLeft]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!sprintStarted) {
      setSprintStarted(true);
    }
    setInputValue(e.target.value);

    if (e.target.value.endsWith(' ')) {
      processWord();
    }
  };

  const processWord = () => {
    const currentWord = words[currentWordIndex];
    const typedWord = inputValue.trim();

    if (typedWord === currentWord) {
      setCorrectWordCount(correctWordCount + 1);
    } else {
      setMistypedWords([...mistypedWords, currentWord]);
    }

    if (currentWordIndex === words.length - 1) {
      // Replenish words if user is fast
      setWords([...words, ...getRandomWords(50)]);
    }

    setCurrentWordIndex(currentWordIndex + 1);
    setInputValue('');
  };

  const endSprint = () => {
    setIsFinished(true);
    setSprintStarted(false);
    addToMistakeDeck(mistypedWords);

    const totalWordsAttempted = currentWordIndex + (inputValue.trim() ? 1 : 0);
    const accuracy = totalWordsAttempted > 0 ? (correctWordCount / totalWordsAttempted) * 100 : 0;
    const wpm = (correctWordCount * (60 / timeLimit));

    setResults({
      totalWords: totalWordsAttempted,
      correctWords: correctWordCount,
      mistypedWords: [...new Set(mistypedWords)],
      wpm: Math.round(wpm),
      accuracy: Math.round(accuracy),
    });
  };

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">단어 스프린트</h1>

      {!sprintStarted && !isFinished && (
        <div className="flex gap-4 mb-4">
          {TIME_OPTIONS.map(time => (
            <button
              key={time}
              onClick={() => setTimeLimit(time)}
              className={`px-4 py-2 rounded-md ${timeLimit === time ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>
              {time}초
            </button>
          ))}
        </div>
      )}

      <div className="relative w-full max-w-2xl">
        <div className="text-2xl font-mono p-4 border rounded-md bg-gray-100 h-32 overflow-hidden mb-4 relative">
            <div 
                className="absolute top-1/2 -translate-y-1/2 flex gap-4 transition-transform duration-200 ease-linear"
                style={{ transform: `translateX(-${(currentWordIndex * 120)}px)` }} // Approximate width of a word
            >
                {words.map((word, index) => (
                    <span 
                        key={index}
                        className={`whitespace-nowrap ${index === currentWordIndex ? 'text-blue-600' : 'text-gray-400'}`}>
                        {word}
                    </span>
                ))}
            </div>
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === ' ' && inputValue.trim() === '' ) e.preventDefault();
          }}
          disabled={isFinished}
          className="w-full text-2xl p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={sprintStarted ? '' : '타이핑을 시작하세요...'}
          autoFocus
        />
        
        <div className="absolute top-1/2 right-4 -translate-y-1/2 text-3xl font-bold text-gray-400">
          {timeLeft}
        </div>
      </div>

      {isFinished && results && (
        <div className="mt-8 p-6 border rounded-lg shadow-xl w-full max-w-2xl bg-white">
          <h2 className="text-2xl font-bold text-center mb-6">결과</h2>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">WPM</p>
              <p className="text-4xl font-bold">{results.wpm}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">정확도</p>
              <p className="text-4xl font-bold">{results.accuracy}%</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">총 시도 단어</p>
              <p className="text-4xl font-bold">{results.totalWords}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">정확한 단어</p>
              <p className="text-4xl font-bold">{results.correctWords}</p>
            </div>
          </div>
          {results.mistypedWords.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-center">오타 단어 (Mistake Deck에 추가됨)</h3>
              <div className="flex flex-wrap gap-2 justify-center mt-2 bg-red-50 p-3 rounded-md">
                {results.mistypedWords.map((word, index) => (
                  <span key={index} className="px-2 py-1 bg-red-200 text-red-800 rounded-md text-sm">{word}</span>
                ))}
              </div>
            </div>
          )}
          <div className="text-center mt-8">
             <button onClick={resetSprint} className="px-6 py-3 bg-blue-500 text-white rounded-md font-semibold text-lg">
                다시 시작
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
