import { describe, expect, it } from 'vitest';
import { getAllCreatures } from '../data/creatures';
import {
  CURATED_QUESTIONS,
  generateBonusFiveRound,
  generateDailyFiveRound,
  getLocalDateKey,
  getPreviousDateKey,
} from './triviaEngine';

describe('Daily 5 curated trivia engine', () => {
  const creatures = getAllCreatures();
  const byId = new Map(creatures.map((c) => [c.id, c]));

  it('validates every curated question against creatures.json with 4 unique valid choices', () => {
    expect(CURATED_QUESTIONS.length).toBeGreaterThanOrEqual(45);
    const seenIds = new Set<string>();

    for (const q of CURATED_QUESTIONS) {
      expect(seenIds.has(q.id)).toBe(false);
      seenIds.add(q.id);

      expect(q.choiceIds).toHaveLength(4);
      expect(new Set(q.choiceIds).size).toBe(4);
      expect(q.choiceIds).toContain(q.correctId);

      for (const id of q.choiceIds) {
        expect(byId.has(id)).toBe(true);
      }

      // Ensure prompt never contains clunky placeholder replacement artifacts
      expect(q.prompt.toLowerCase()).not.toContain('this mystery animal');
      expect(q.prompt.toLowerCase()).not.toContain('this critter');
    }
  });

  it('generates deterministic 5-question Daily 5 rounds with unique answers', () => {
    const r1 = generateDailyFiveRound('2026-12-15', creatures);
    const r2 = generateDailyFiveRound('2026-12-15', creatures);
    const rOther = generateDailyFiveRound('2026-12-16', creatures);

    expect(r1.mode).toBe('daily');
    expect(r1.dateKey).toBe('2026-12-15');
    expect(r1.questions).toHaveLength(5);
    expect(r1.questions.map((q) => q.id)).toEqual(r2.questions.map((q) => q.id));
    expect(r1.questions.map((q) => q.correctId)).not.toEqual(
      rOther.questions.map((q) => q.correctId)
    );
    expect(new Set(r1.questions.map((q) => q.correctId)).size).toBe(5);
  });

  it('deprioritizes downvoted prompts in bonus rounds and computes date keys accurately', () => {
    const b1 = generateBonusFiveRound(1, creatures);
    const b2 = generateBonusFiveRound(2, creatures);
    expect(b1.mode).toBe('bonus');
    expect(b1.questions).toHaveLength(5);
    expect(b2.questions).toHaveLength(5);

    const downvoted = [b1.questions[0].id];
    const b1Filtered = generateBonusFiveRound(1, creatures, downvoted);
    expect(b1Filtered.questions.map((q) => q.id)).not.toContain(downvoted[0]);

    expect(getPreviousDateKey('2026-12-15')).toBe('2026-12-14');
    expect(getLocalDateKey(new Date(2026, 11, 15))).toBe('2026-12-15');
  });
});
