'use client';

import { useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { trimWhitespace, collapseNewlines, wrapLines } from '../lib/text-utils';

interface CustomText {
  title: string;
  content: string;
  createdAt: string;
}

interface CustomTextModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (text: string) => void;
}

export default function CustomTextModal({ isOpen, onClose, onApply }: CustomTextModalProps) {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [shouldSave, setShouldSave] = useState(false);
  
  const [trim, setTrim] = useState(true);
  const [collapse, setCollapse] = useState(true);
  const [wrap, setWrap] = useState(true);

  const [savedTexts, setSavedTexts] = useLocalStorage<CustomText[]>('customTexts', []);

  const handleApply = () => {
    let processedText = text;
    if (trim) processedText = trimWhitespace(processedText);
    if (collapse) processedText = collapseNewlines(processedText);
    if (wrap) processedText = wrapLines(processedText, 80);

    if (shouldSave && title && processedText) {
      const newText: CustomText = {
        title,
        content: processedText,
        createdAt: new Date().toISOString(),
      };
      setSavedTexts([newText, ...savedTexts]);
    }
    
    onApply(processedText);
    onClose();
  };

  const handleSelectSaved = (content: string) => {
    setText(content);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-4">커스텀 텍스트</h2>
        <p className="text-sm text-gray-500 mb-4">서버로 전송되지 않으며, 브라우저에만 저장됩니다.</p>
        
        <textarea
          className="w-full h-40 p-2 border rounded-md font-mono"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="여기에 텍스트를 붙여넣으세요..."
        />
        
        <div className="my-4">
          <h3 className="font-semibold mb-2">전처리 옵션</h3>
          <label className="flex items-center"><input type="checkbox" checked={trim} onChange={() => setTrim(!trim)} className="mr-2"/>앞뒤/중복 공백 정리</label>
          <label className="flex items-center"><input type="checkbox" checked={collapse} onChange={() => setCollapse(!collapse)} className="mr-2"/>연속 줄바꿈 축소</label>
          <label className="flex items-center"><input type="checkbox" checked={wrap} onChange={() => setWrap(!wrap)} className="mr-2"/>긴 줄 자동 줄바꿈 (80자)</label>
        </div>

        <div className="my-4">
          <label className="flex items-center">
            <input type="checkbox" checked={shouldSave} onChange={() => setShouldSave(!shouldSave)} className="mr-2" />
            로컬에 저장하기
          </label>
          {shouldSave && (
            <input
              type="text"
              className="w-full p-2 border rounded-md mt-2"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="제목을 입력하세요"
            />
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md">취소</button>
          <button onClick={handleApply} className="px-4 py-2 bg-blue-500 text-white rounded-md">적용</button>
        </div>

        {savedTexts.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">저장된 텍스트</h3>
            <ul className="max-h-40 overflow-y-auto border rounded-md">
              {savedTexts.map((saved, i) => (
                <li key={i} className="p-2 border-b hover:bg-gray-100 cursor-pointer flex justify-between items-center" onClick={() => handleSelectSaved(saved.content)}>
                  <span>{saved.title}</span>
                  <span className="text-xs text-gray-400">{new Date(saved.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
