export type Sentence = {
  text: string;
  length: number;
  difficulty: 'easy' | 'medium' | 'hard';
};

export const SENTENCES: string[] = [
  "The quick brown fox jumps over the lazy dog.",
  "Life is what happens when you're busy making other plans.",
  "The only thing we have to fear is fear itself.",
  "To be or not to be, that is the question.",
  "In three words I can sum up everything I've learned about life: it goes on.",
  "The greatest glory in living lies not in never falling, but in rising every time we fall.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "It is during our darkest moments that we must focus to see the light.",
  "Whoever is happy will make others happy too.",
  "The purpose of our lives is to be happy.",
];

export const LENGTH_FILTERS = {
  short: (text: string) => text.length <= 40,
  medium: (text: string) => text.length > 40 && text.length <= 100,
  long: (text: string) => text.length > 100,
};

const calculateDifficultyScore = (text: string): number => {
  const avgWordLength = text.split(' ').reduce((acc, word) => acc + word.length, 0) / text.split(' ').length;
  const hasSpecialChars = /[\d\W]/.test(text.replace(/\s/g, ''));
  return text.length + avgWordLength + (hasSpecialChars ? 10 : 0);
};

export const getDifficulty = (text: string): 'easy' | 'medium' | 'hard' => {
  const score = calculateDifficultyScore(text);
  if (score < 60) return 'easy';
  if (score < 120) return 'medium';
  return 'hard';
};

export const getSentences = (filters: {
  length?: Array<keyof typeof LENGTH_FILTERS>;
  difficulty?: Array<'easy' | 'medium' | 'hard'>;
}): Sentence[] => {
  let sentences = SENTENCES;

  if (filters.length && filters.length.length > 0) {
    sentences = sentences.filter(sentence =>
      filters.length?.some(filter => LENGTH_FILTERS[filter](sentence))
    );
  }

  if (filters.difficulty && filters.difficulty.length > 0) {
    sentences = sentences.filter(sentence =>
      filters.difficulty?.includes(getDifficulty(sentence))
    );
  }

  return sentences.map(text => ({
    text,
    length: text.length,
    difficulty: getDifficulty(text),
  }));
};
