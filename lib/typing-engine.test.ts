import { TypingEngine } from './typing-engine';

describe('TypingEngine', () => {
  const targetText = 'hello world';
  let engine: TypingEngine;

  beforeEach(() => {
    engine = new TypingEngine(targetText);
  });

  it('should initialize correctly', () => {
    expect(engine.getCursorPosition()).toBe(0);
    expect(engine.getTypingStates()).toEqual(new Array(targetText.length).fill('pending'));
    expect(engine.isFinished()).toBe(false);
  });

  it('should process correct key presses', () => {
    engine.processInput('h');
    engine.processInput('e');
    expect(engine.getCursorPosition()).toBe(2);
    expect(engine.getTypingStates().slice(0, 2)).toEqual(['correct', 'correct']);
  });

  it('should process incorrect key presses', () => {
    engine.processInput('h');
    engine.processInput('x');
    expect(engine.getCursorPosition()).toBe(2);
    expect(engine.getTypingStates().slice(0, 2)).toEqual(['correct', 'incorrect']);
  });

  it('should handle backspace', () => {
    engine.processInput('h');
    engine.processInput('e');
    engine.processBackspace();
    expect(engine.getCursorPosition()).toBe(1);
    expect(engine.getTypingStates().slice(0, 2)).toEqual(['correct', 'pending']);
  });

  it('should calculate stats correctly', (done) => {
    engine.processInput('h');
    setTimeout(() => {
      engine.processInput('e');
      engine.processInput('l');
      engine.processInput('l');
      engine.processInput('o');
      const stats = engine.getStats();
      expect(stats.wpm).toBeGreaterThan(0);
      expect(stats.cpm).toBeGreaterThan(0);
      expect(stats.accuracy).toBe(100);
      done();
    }, 100);
  });

  it('should finish correctly', () => {
    for (const char of targetText) {
      engine.processInput(char);
    }
    expect(engine.isFinished()).toBe(true);
    expect(engine.getCursorPosition()).toBe(targetText.length);
    expect(engine.getTypingStates()).toEqual(new Array(targetText.length).fill('correct'));
  });
});
