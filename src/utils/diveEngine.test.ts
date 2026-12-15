import { describe, expect, it } from 'vitest';
import { getAllCreatures } from '../data/creatures';
import {
  DIVE_PROMPTS,
  evaluateDivePick,
  generateBonusDiveRound,
  generateDailyDiveRound,
  getCreatureRarity,
  getDepthRankLabel,
  searchDiveCandidates,
} from './diveEngine';

describe('Krillion-style Animal Dive engine', () => {
  const creatures = getAllCreatures();

  it('ensures every dive prompt has >= 6 valid creatures spanning multiple rarity tiers', () => {
    for (const spec of DIVE_PROMPTS) {
      const valid = creatures.filter((c) => spec.matches(c));
      expect(valid.length).toBeGreaterThanOrEqual(6);
      const tiers = new Set(valid.map((c) => getCreatureRarity(c).tier));
      expect(tiers.size).toBeGreaterThanOrEqual(2);
    }
  });

  it('generates deterministic 5-prompt Daily Dive rounds with 12-tile quick boards', () => {
    const r1 = generateDailyDiveRound('2026-12-15', creatures);
    const r2 = generateDailyDiveRound('2026-12-15', creatures);
    const rOther = generateDailyDiveRound('2026-12-16', creatures);

    expect(r1.mode).toBe('daily');
    expect(r1.prompts).toHaveLength(5);
    expect(r1.prompts.map((p) => p.id)).toEqual(r2.prompts.map((p) => p.id));
    expect(r1.prompts.map((p) => p.id)).not.toEqual(
      rOther.prompts.map((p) => p.id)
    );

    for (const prompt of r1.prompts) {
      expect(prompt.quickBoard).toHaveLength(12);
      const validOnBoard = prompt.quickBoard.filter((c) =>
        prompt.validIds.includes(c.id)
      );
      expect(validOnBoard.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('scores common picks shallow and rare/krillion picks deep, while rejecting invalid picks gracefully', () => {
    const round = generateDailyDiveRound('2026-12-15', creatures);
    const oceanPrompt =
      round.prompts.find((p) => p.id === 'dive-ocean') ?? round.prompts[0];

    const validMatch = oceanPrompt.quickBoard.find((c) =>
      oceanPrompt.validIds.includes(c.id)
    )!;
    const invalidMatch = oceanPrompt.quickBoard.find(
      (c) => !oceanPrompt.validIds.includes(c.id)
    )!;

    const validEval = evaluateDivePick(oceanPrompt, validMatch);
    expect(validEval.valid).toBe(true);
    expect(validEval.tierInfo.depthMeters).toBeGreaterThanOrEqual(200);

    const invalidEval = evaluateDivePick(oceanPrompt, invalidMatch);
    expect(invalidEval.valid).toBe(false);
    expect(invalidEval.reason.toLowerCase()).toContain('try another');

    const bonus = generateBonusDiveRound(1, creatures);
    expect(bonus.prompts).toHaveLength(5);

    expect(searchDiveCandidates('shark', creatures).length).toBeGreaterThan(0);
    expect(getDepthRankLabel(4500)).toBe('One in a Krillion!');
    expect(getDepthRankLabel(250)).toBe('Sunlit Plankton');
  });
});
