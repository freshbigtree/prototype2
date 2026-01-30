'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TypingEvent, ReplayData, TypingState } from '../lib/typing-engine';

interface ReplayProps {
  replayData: ReplayData;
  onClose: () => void;
}

const Replay: React.FC<ReplayProps> = ({ replayData, onClose }) => {
  const { targetText, eventLog } = replayData;
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);

  const animationFrameId = useRef<number>();
  const lastUpdateTime = useRef<number>();

  const totalDuration = eventLog.length > 0 ? eventLog[eventLog.length - 1].t : 0;

  const pauseMarkers = useMemo(() => {
    return eventLog.reduce((acc, event, index) => {
        if (index > 0) {
            const prevEvent = eventLog[index - 1];
            if (event.t - prevEvent.t >= 800) {
                acc.push({ time: prevEvent.t, duration: event.t - prevEvent.t });
            }
        }
        return acc;
    }, [] as {time: number, duration: number}[]);
  }, [eventLog]);

  useEffect(() => {
    const animate = (time: number) => {
      if (!lastUpdateTime.current) {
        lastUpdateTime.current = time;
      }
      const deltaTime = (time - lastUpdateTime.current) * playbackSpeed;
      lastUpdateTime.current = time;

      setCurrentTime(prevTime => {
          const newTime = Math.min(prevTime + deltaTime, totalDuration);
          if(newTime === totalDuration) {
              setIsPlaying(false);
          }
          return newTime;
      });

      animationFrameId.current = requestAnimationFrame(animate);
    };

    if (isPlaying) {
      lastUpdateTime.current = performance.now();
      animationFrameId.current = requestAnimationFrame(animate);
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, playbackSpeed, totalDuration]);

  useEffect(() => {
    const nextEventIndex = eventLog.findIndex(event => event.t > currentTime);
    setCurrentEventIndex(nextEventIndex === -1 && currentTime > 0 ? eventLog.length : nextEventIndex);
  }, [currentTime, eventLog]);
  
  const { typingStates, cursorPosition } = useMemo(() => {
    let tempUserInput = '';
    for(let i=0; i < currentEventIndex; i++){
        const event = eventLog[i];
        if(event.type === 'input') {
            tempUserInput += event.key;
        } else if (event.type === 'backspace') {
            tempUserInput = tempUserInput.slice(0, -1);
        }
    }
    
    const states: TypingState[] = targetText.split('').map((char, i) => {
        if (i < tempUserInput.length) {
            return tempUserInput[i] === char ? 'correct' : 'incorrect';
        }
        return 'pending';
    });
    
    return { typingStates: states, cursorPosition: tempUserInput.length };
  }, [currentEventIndex, eventLog, targetText]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-4xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-4">리플레이</h2>
        
        <div className="font-mono text-2xl p-4 border rounded-md bg-gray-50 relative">
            {targetText.split('').map((char, index) => {
                let color = 'text-gray-400';
                if(typingStates[index] === 'correct') color = 'text-green-500';
                if(typingStates[index] === 'incorrect') color = 'text-red-500';
                return <span key={index} className={color}>{char}</span>
            })}
            <span className="absolute bg-black w-px h-8 animate-pulse" style={{ left: `${cursorPosition * 0.6}em` }}/>
        </div>

        <div className="mt-4 relative h-6">
            <input
              type="range"
              min="0"
              max={totalDuration}
              value={currentTime}
              step="1"
              onChange={handleSliderChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            {pauseMarkers.map((marker, i) => (
                <div key={i} className="absolute top-0 h-full bg-yellow-400 opacity-50 rounded"
                    style={{ 
                        left: `${(marker.time / totalDuration) * 100}%`, 
                        width: `${(marker.duration / totalDuration) * 100}%` 
                    }}
                    title={`멈칫 구간: ${(marker.duration / 1000).toFixed(2)}초`} />
            ))}
        </div>

        <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4">
                <button onClick={() => setIsPlaying(!isPlaying)} className="px-4 py-2 bg-blue-500 text-white rounded-md w-24">
                  {isPlaying ? '일시정지' : '재생'}
                </button>
                <span className="text-sm font-mono">{(currentTime / 1000).toFixed(2)}s / {(totalDuration / 1000).toFixed(2)}s</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-sm">속도:</span>
                {[0.5, 1, 2].map(speed => (
                    <button 
                        key={speed} 
                        onClick={() => setPlaybackSpeed(speed)} 
                        className={`px-3 py-1 rounded-md text-sm ${playbackSpeed === speed ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>
                        {speed}x
                    </button>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Replay; 
