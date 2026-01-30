export type TypingState = 'correct' | 'incorrect' | 'pending';

export interface TypingEvent {
  t: number; // timestamp relative to the start of the session
  type: 'input' | 'backspace';
  key?: string; // the key that was pressed for 'input' events
  pos: number; // cursor position after the event
  correct?: boolean; // if the input was correct
}

const SCHEMA_VERSION = 1;

export interface ReplayData {
    schemaVersion: number;
    targetText: string;
    eventLog: TypingEvent[];
}

export class TypingEngine {
  private targetText: string;
  private userInput: string = '';
  private eventLog: TypingEvent[] = [];
  private startTime: number | null = null;

  constructor(targetText: string) {
    this.targetText = targetText;
  }

  private recordEvent(type: 'input' | 'backspace', key?: string) {
    if (this.startTime === null) return;

    const pos = this.userInput.length;
    let correct: boolean | undefined = undefined;
    if (type === 'input') {
      correct = this.targetText[pos - 1] === key;
    }

    this.eventLog.push({ 
        t: performance.now() - this.startTime,
        type,
        key,
        pos,
        correct
    });
  }

  processInput(key: string): boolean {
    if (this.startTime === null) {
      this.startTime = performance.now();
      this.eventLog = []; // Reset log on first input
    }
    
    if (this.userInput.length >= this.targetText.length) {
      return false; // Already finished
    }

    this.userInput += key;
    const correct = this.targetText[this.userInput.length - 1] === key;
    this.recordEvent('input', key);
    return correct;
  }

  processBackspace(): void {
    if (this.userInput.length > 0) {
        if (this.startTime === null) { // Timer might not have started if user only types backspace
            this.startTime = performance.now();
            this.eventLog = [];
        }
      this.userInput = this.userInput.slice(0, -1);
      this.recordEvent('backspace');
    }
  }

  getTypingStates(): TypingState[] {
    return this.targetText.split('').map((_, i) => {
      if (i >= this.userInput.length) return 'pending';
      return this.userInput[i] === this.targetText[i] ? 'correct' : 'incorrect';
    });
  }

  getCursorPosition(): number {
    return this.userInput.length;
  }
  
  isFinished(): boolean {
    return this.userInput.length === this.targetText.length;
  }

  getReplayData(): ReplayData {
    return {
        schemaVersion: SCHEMA_VERSION,
        targetText: this.targetText,
        eventLog: this.eventLog,
    };
  }

  getCurrentWord(): string | null {
    const cursor = this.getCursorPosition();
    const textBeforeCursor = this.targetText.substring(0, cursor);
    const words = textBeforeCursor.split(' ');
    return words[words.length - 1] || null;
  }

  getStats() {
    if (this.startTime === null) {
      return {
        wpm: 0,
        accuracy: 100,
        mistakes: 0,
        totalChars: 0,
        elapsedTime: 0,
      };
    }

    const elapsedTime = performance.now() - this.startTime;
    const minutes = elapsedTime / 1000 / 60;
    
    const totalChars = this.userInput.length;
    const correctChars = this.userInput.split('').filter((char, i) => {
      return i < this.targetText.length && char === this.targetText[i];
    }).length;
    
    const mistakes = totalChars - correctChars;
    
    // WPM is based on correctly typed characters (a "word" is 5 chars)
    const wpm = minutes > 0 ? (correctChars / 5) / minutes : 0;

    const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 100;

    return {
      wpm,
      accuracy,
      mistakes,
      totalChars,
      elapsedTime,
    };
  }
}
