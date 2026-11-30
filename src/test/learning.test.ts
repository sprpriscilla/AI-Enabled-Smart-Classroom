import { describe, expect, it } from 'vitest';
import { improvement, learningLevel, recommendation, topicEntries } from '@/lib/learning';

describe('learning progress rules', () => {
  it('marks scores below 40 as needing support', () => {
    expect(learningLevel(39)).toBe('Needs support');
  });

  it('marks scores from 40 through 69 as developing', () => {
    expect(learningLevel(40)).toBe('Developing');
    expect(learningLevel(69)).toBe('Developing');
  });

  it('marks scores of 70 and above as on track', () => {
    expect(learningLevel(70)).toBe('On track');
    expect(learningLevel(100)).toBe('On track');
  });

  it('calculates improvement in percentage points', () => {
    expect(improvement(40, 80)).toBe(40);
    expect(improvement(80, 40)).toBe(-40);
  });

  it('recommends simpler guided practice for weak topics', () => {
    expect(recommendation(33)).toContain('foundations');
  });

  it('reads topic scores instead of relying on an overall percentage', () => {
    expect(topicEntries({ Fractions: { score: 4, total: 10, percentage: 40 } })).toEqual([
      ['Fractions', { score: 4, total: 10, percentage: 40 }],
    ]);
  });
});
