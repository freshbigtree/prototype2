const SCHEMA_VERSION = 1;
const MISTAKE_DECK_KEY = 'mistakeDeck';

export interface MistakeEntry {
  word: string;
  count: number;
  lastSeen: number; // timestamp
  sourceMode: string;
}

export interface MistakeDeck {
  schemaVersion: number;
  entries: MistakeEntry[];
}

export const getMistakeDeck = (): MistakeDeck => {
  if (typeof window === 'undefined') {
    return { schemaVersion: SCHEMA_VERSION, entries: [] };
  }
  try {
    const data = localStorage.getItem(MISTAKE_DECK_KEY);
    if (data) {
      const deck = JSON.parse(data) as MistakeDeck;
      if (deck.schemaVersion === SCHEMA_VERSION) {
        return deck;
      }
    }
  } catch (error) {
    console.error('Error reading mistake deck from localStorage', error);
  }
  // Return a new deck if old one is not found or version is mismatched
  return { schemaVersion: SCHEMA_VERSION, entries: [] };
};

export const saveMistakeDeck = (deck: MistakeDeck) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MISTAKE_DECK_KEY, JSON.stringify(deck));
  } catch (error) {
    console.error('Error saving mistake deck to localStorage', error);
  }
};

export const addMistake = (word: string, sourceMode: string) => {
  const deck = getMistakeDeck();
  const existingEntry = deck.entries.find(entry => entry.word === word && entry.sourceMode === sourceMode);

  if (existingEntry) {
    existingEntry.count++;
    existingEntry.lastSeen = Date.now();
  } else {
    deck.entries.push({
      word,
      count: 1,
      lastSeen: Date.now(),
      sourceMode,
    });
  }

  saveMistakeDeck(deck);
};
