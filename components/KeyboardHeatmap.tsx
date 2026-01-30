'use client';

import { KeyStats } from '../lib/heatmap-data';

const KEYBOARD_LAYOUT = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

interface KeyboardHeatmapProps {
  stats: { [key: string]: KeyStats };
}

const getErrorRateColor = (errorRate: number): string => {
    if (errorRate > 0.5) return 'bg-red-700';
    if (errorRate > 0.3) return 'bg-red-600';
    if (errorRate > 0.2) return 'bg-red-500';
    if (errorRate > 0.1) return 'bg-red-400';
    if (errorRate > 0.05) return 'bg-red-300';
    if (errorRate > 0) return 'bg-red-200';
    return 'bg-gray-300';
};

export const KeyboardHeatmap: React.FC<KeyboardHeatmapProps> = ({ stats }) => {
  return (
    <div className="w-full p-4 bg-gray-100 rounded-lg">
      {KEYBOARD_LAYOUT.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1 my-1">
          {row.map(key => {
            const keyStat = stats[key.toLowerCase()];
            const errorRate = keyStat && keyStat.totalPress > 0 ? keyStat.errorPress / keyStat.totalPress : 0;
            const color = getErrorRateColor(errorRate);
            
            return (
              <div 
                key={key} 
                className={`w-12 h-12 flex items-center justify-center rounded-md font-mono text-white ${color} transition-colors duration-300`}
                title={`Key: ${key}\nTotal: ${keyStat?.totalPress || 0}\nErrors: ${keyStat?.errorPress || 0}`}>
                {key}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};