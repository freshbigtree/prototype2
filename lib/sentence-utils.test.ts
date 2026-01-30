import {
  getSentences,
  getDifficulty,
  SENTENCES,
  LENGTH_FILTERS,
} from './sentence-utils';

describe('sentence-utils', () => {
  describe('getDifficulty', () => {
    it('should classify sentences by difficulty', () => {
      expect(getDifficulty(SENTENCES[0])).toBe('easy');
      expect(getDifficulty(SENTENCES[5])).toBe('medium');
      expect(getDifficulty(SENTENCES[6])).toBe('medium');
    });
  });

  describe('getSentences', () => {
    it('should return all sentences if no filters are provided', () => {
      const sentences = getSentences({});
      expect(sentences.length).toBe(SENTENCES.length);
    });

    it('should filter by length', () => {
      const shortSentences = getSentences({ length: ['short'] });
      expect(shortSentences.every(s => LENGTH_FILTERS.short(s.text))).toBe(true);

      const mediumSentences = getSentences({ length: ['medium'] });
      expect(mediumSentences.every(s => LENGTH_FILTERS.medium(s.text))).toBe(true);
    });

    it('should filter by difficulty', () => {
      const easySentences = getSentences({ difficulty: ['easy'] });
      expect(easySentences.every(s => s.difficulty === 'easy')).toBe(true);

      const mediumSentences = getSentences({ difficulty: ['medium'] });
      expect(mediumSentences.every(s => s.difficulty === 'medium')).toBe(true);
    });

    it('should combine filters', () => {
      const filteredSentences = getSentences({
        length: ['medium'],
        difficulty: ['easy'],
      });

      expect(
        filteredSentences.every(
          s => LENGTH_FILTERS.medium(s.text) && s.difficulty === 'easy'
        )
      ).toBe(true);
    });
  });
});
