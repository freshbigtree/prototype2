'use client';

import { useState, useEffect, useRef } from 'react';
import { useSettings, Theme, FontSize, LineHeight, FontFamily } from '../context/SettingsContext';
import { FiSettings } from 'react-icons/fi';

export default function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    theme, setTheme, 
    fontSize, setFontSize, 
    lineHeight, setLineHeight, 
    fontFamily, setFontFamily 
  } = useSettings();
  const panelRef = useRef<HTMLDivElement>(null);

  const togglePanel = () => setIsOpen(!isOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      panelRef.current?.focus();
    } 

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);


  return (
    <div>
      <button onClick={togglePanel} className="fixed top-4 right-4 z-50 p-2 bg-gray-200 dark:bg-gray-800 rounded-full">
        <FiSettings className="h-6 w-6 text-gray-800 dark:text-gray-200" />
      </button>

      {isOpen && (
        <div 
          ref={panelRef}
          tabIndex={-1}
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
      
      <div className={`fixed top-0 right-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">UI 설정</h2>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">테마</label>
            <select value={theme} onChange={e => setTheme(e.target.value as Theme)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="light">라이트</option>
              <option value="dark">다크</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">폰트 크기</label>
            <select value={fontSize} onChange={e => setFontSize(e.target.value as FontSize)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="sm">작게</option>
              <option value="md">보통</option>
              <option value="lg">크게</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">라인 높이</label>
            <select value={lineHeight} onChange={e => setLineHeight(e.target.value as LineHeight)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="tight">좁게 (1.4)</option>
              <option value="normal">보통 (1.6)</option>
              <option value="loose">넓게 (1.8)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">글꼴</label>
            <select value={fontFamily} onChange={e => setFontFamily(e.target.value as FontFamily)} className="w-full p-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
              <option value="mono">고정폭 (Mono)</option>
              <option value="sans">산세리프 (Sans)</option>
              <option value="serif">세리프 (Serif)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
