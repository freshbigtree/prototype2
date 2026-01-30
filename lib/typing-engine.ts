export type TypingState = 'correct' | 'incorrect' | 'pending';
export type TypingEvent = {
  t: number;
  type: 'key' | 'backspace';
  key?: string;
  pos: number;
  correct?: boolean;
};

export class TypingEngine {
  private targetText: string;
  private userInput: string = '';
  private startTime: number | null = null;
  private endTime: number | null = null;
  private eventLog: TypingEvent[] = [];

  constructor(targetText: string) {
    this.targetText = targetText;
  }

  private getElapsedTime(): number {
    if (!this.startTime) return 0;
    const endTime = this.endTime || performance.now();
    return (endTime - this.startTime) / 1000;
  }

  private recordEvent(type: 'key' | 'backspace', key?: string) {
    if (!this.startTime) return;
    const correct = key === this.targetText[this.userInput.length - 1];
    this.eventLog.push({ t: performance.now() - this.startTime, type, key, pos: this.userInput.length, correct });
  }

  private startTimer() {
    if (!this.startTime) {
      this.startTime = performance.now();
    }
  }

  private stopTimer() {
    if (this.startTime && !this.endTime) {
      this.endTime = performance.now();
    }
  }

  processInput(key: string): void {
    this.startTimer();

    if (this.userInput.length === this.targetText.length) return;

    this.userInput += key;
    this.recordEvent('key', key);

    if (this.userInput.length === this.targetText.length) {
      this.stopTimer();
    }
  }

  processBackspace(): void {
    if (this.userInput.length > 0) {
      this.userInput = this.userInput.slice(0, -1);
      this.recordEvent('backspace');
    }
  }

  getStats() {
    const elapsedTime = this.getElapsedTime();
    const words = this.userInput.length / 5;
    const wpm = elapsedTime > 0 ? (words / elapsedTime) * 60 : 0;
    const cpm = elapsedTime > 0 ? (this.userInput.length / elapsedTime) * 60 : 0;
    const errors = this.eventLog.filter(e => e.type === 'key' && !e.correct).length;
    const accuracy = this.userInput.length > 0 ? ((this.userInput.length - errors) / this.userInput.length) * 100 : 100;

    return {
      wpm: Math.round(wpm),
      cpm: Math.round(cpm),
      accuracy: Math.round(accuracy),
      errors,
      elapsedTime: Math.round(elapsedTime * 100) / 100,
    };
  }

  getTypingStates(): TypingState[] {
    const states: TypingState[] = [];
    for (let i = 0; i < this.targetText.length; i++) {
      if (i < this.userInput.length) {
        states.push(this.userInput[i] === this.targetText[i] ? 'correct' : 'incorrect');
      } else {
        states.push('pending');
      }
    }
    return states;
  }

  getCursorPosition(): number {
    return this.userInput.length;
  }

  getEventLog(): TypingEvent[] {
    return this.eventLog;
  }

  isFinished(): boolean {
    return this.userInput.length === this.targetText.length;
  }
}