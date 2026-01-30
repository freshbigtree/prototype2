'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

export type Theme = 'light' | 'dark';
export type FontSize = 'sm' | 'md' | 'lg';
export type LineHeight = 'tight' | 'normal' | 'loose';
export type FontFamily = 'mono' | 'sans' | 'serif';

interface Settings {
  theme: Theme;
  fontSize: FontSize;
  lineHeight: LineHeight;
  fontFamily: FontFamily;
}

interface SettingsContextType extends Settings {
  setTheme: (theme: Theme) => void;
  setFontSize: (size: FontSize) => void;
  setLineHeight: (height: LineHeight) => void;
  setFontFamily: (font: FontFamily) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useLocalStorage<Theme>('settings:theme', 'light');
  const [fontSize, setFontSize] = useLocalStorage<FontSize>('settings:fontSize', 'md');
  const [lineHeight, setLineHeight] = useLocalStorage<LineHeight>('settings:lineHeight', 'normal');
  const [fontFamily, setFontFamily] = useLocalStorage<FontFamily>('settings:fontFamily', 'mono');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  return (
    <SettingsContext.Provider value={{ theme, setTheme, fontSize, setFontSize, lineHeight, setLineHeight, fontFamily, setFontFamily }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
