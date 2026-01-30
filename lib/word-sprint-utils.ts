export const WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "is", "are", "was", "were", "has", "had", "does", "did", "doing", "went",
  "got", "made", "knew", "taken", "used", "seen", "thought", "came", "found", "told",
  "world", "school", "state", "family", "student", "group", "country", "problem", "hand", "part",
  "place", "case", "week", "company", "system", "program", "question", "work", "government", "number",
  "night", "point", "home", "water", "room", "mother", "area", "money", "story", "fact",
  "month", "lot", "right", "study", "book", "eye", "job", "word", "business", "issue",
  "side", "kind", "head", "house", "service", "friend", "father", "power", "hour", "game",
  "line", "end", "member", "law", "car", "city", "community", "name", "president", "team",
  "minute", "idea", "kid", "body", "information", "back", "parent", "face", "others", "level",
  "office", "door", "health", "person", "art", "war", "history", "party", "result", "change"
];

export const getRandomWords = (count: number): string[] => {
  const shuffled = WORDS.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

export type SprintResult = {
  totalWords: number;
  correctWords: number;
  mistypedWords: string[];
  wpm: number;
  accuracy: number;
};

// Mistake Deck
const MISTAKE_DECK_KEY = 'mistakeDeck';

export const getMistakeDeck = (): string[] => {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem(MISTAKE_DECK_KEY);
  return saved ? JSON.parse(saved) : [];
};

export const addToMistakeDeck = (words: string[]) => {
  if (typeof window === 'undefined') return;
  const currentDeck = getMistakeDeck();
  const newDeck = [...new Set([...currentDeck, ...words])]; // Avoid duplicates
  localStorage.setItem(MISTAKE_DECK_KEY, JSON.stringify(newDeck));
};
