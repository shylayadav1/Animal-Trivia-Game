import { describe, expect, it } from 'vitest';
import {
  CATALYST_BY_ID,
  CATALYSTS,
  FIELD_QUESTS,
  findNextMagnifyingHint,
  getBranchProgressForOrganism,
  getChapterCatalystsToUnlock,
  getMismatchFeedback,
  ORGANISM_BY_ID,
  ORGANISMS,
  RECIPES,
  SAME_PAIR_RECIPES,
  tryCombine,
  tryCombineAny,
} from './evolutionData';

describe('CLADECRAFT evolutionary DAG & progression', () => {
  it('defines >= 32 unique organisms and >= 18 unique catalysts with Explorer & Scientist fields', () => {
    expect(ORGANISMS.length).toBeGreaterThanOrEqual(32);
    expect(CATALYSTS.length).toBeGreaterThanOrEqual(18);

    const orgIds = new Set(ORGANISMS.map((o) => o.id));
    expect(orgIds.size).toBe(ORGANISMS.length);

    const catIds = new Set(CATALYSTS.map((c) => c.id));
    expect(catIds.size).toBe(CATALYSTS.length);

    for (const org of ORGANISMS) {
      expect(org.explorer.name.trim().length).toBeGreaterThan(0);
      expect(org.explorer.story.trim().length).toBeGreaterThan(20);
      expect(org.scientist.cladeName.trim().length).toBeGreaterThan(0);
      expect(org.scientist.epochAndMa.trim().length).toBeGreaterThan(0);
      expect(org.scientist.synapomorphy.trim().length).toBeGreaterThan(0);
      expect(org.scientist.scienceCheck.trim().length).toBeGreaterThan(10);
    }

    for (const r of RECIPES) {
      expect(ORGANISM_BY_ID.has(r.organismId)).toBe(true);
      expect(CATALYST_BY_ID.has(r.catalystId)).toBe(true);
      expect(ORGANISM_BY_ID.has(r.resultId)).toBe(true);
    }

    for (const sr of SAME_PAIR_RECIPES) {
      if (sr.inputKind === 'organism') {
        expect(ORGANISM_BY_ID.has(sr.inputId)).toBe(true);
      } else {
        expect(CATALYST_BY_ID.has(sr.inputId)).toBe(true);
      }
      if (sr.resultKind === 'organism') {
        expect(ORGANISM_BY_ID.has(sr.resultId)).toBe(true);
      } else {
        expect(CATALYST_BY_ID.has(sr.resultId)).toBe(true);
      }
    }
  });

  it('proves 100% of organisms, catalysts, and quests are reachable from Single Cell + Warm Ocean', () => {
    const discovered = new Set<string>(['single-cell']);
    const catalysts = new Set<string>(['warm-ocean']);

    let progressed = true;
    while (progressed) {
      progressed = false;

      const newlyUnlockedCats = getChapterCatalystsToUnlock(
        Array.from(discovered),
        Array.from(catalysts)
      );
      for (const cId of newlyUnlockedCats) {
        if (!catalysts.has(cId)) {
          catalysts.add(cId);
          progressed = true;
        }
      }

      for (const recipe of RECIPES) {
        if (
          discovered.has(recipe.organismId) &&
          catalysts.has(recipe.catalystId) &&
          !discovered.has(recipe.resultId)
        ) {
          discovered.add(recipe.resultId);
          progressed = true;
        }
      }

      for (const sr of SAME_PAIR_RECIPES) {
        const inputReady =
          sr.inputKind === 'organism'
            ? discovered.has(sr.inputId)
            : catalysts.has(sr.inputId);
        if (!inputReady) continue;

        if (sr.resultKind === 'organism' && !discovered.has(sr.resultId)) {
          discovered.add(sr.resultId);
          progressed = true;
        } else if (sr.resultKind === 'catalyst' && !catalysts.has(sr.resultId)) {
          catalysts.add(sr.resultId);
          progressed = true;
        }
      }
    }

    expect(discovered.size).toBe(ORGANISMS.length);
    expect(catalysts.size).toBe(CATALYSTS.length);

    for (const quest of FIELD_QUESTS) {
      for (const targetId of quest.targetOrganismIds) {
        expect(discovered.has(targetId)).toBe(true);
      }
    }
  });

  it('validates onboarding recipe, branch pips, hints, and contextual mismatch nudges', () => {
    const firstCombo = tryCombine('single-cell', 'warm-ocean');
    expect(firstCombo?.result.id).toBe('sea-sponge');

    const ch1Wave1 = getChapterCatalystsToUnlock(
      ['single-cell', 'sea-sponge'],
      ['warm-ocean']
    );
    expect(ch1Wave1).toEqual(['stinging-cells', 'bilateral-symmetry']);

    const ch1Wave2 = getChapterCatalystsToUnlock(
      ['single-cell', 'sea-sponge', 'flatworm'],
      ['warm-ocean', ...ch1Wave1]
    );
    expect(ch1Wave2).toEqual(['hard-shell', 'backbone']);

    const altIchthyosaur = tryCombineAny(
      'first-reptile',
      'organism',
      'shallow-sea',
      'catalyst'
    );
    expect(altIchthyosaur?.resultKind).toBe('organism');
    if (altIchthyosaur?.resultKind === 'organism') {
      expect(altIchthyosaur.organism.id).toBe('ichthyosaur');
    }

    const singleCellProgress = getBranchProgressForOrganism('single-cell', [
      'single-cell',
      'sea-sponge',
    ]);
    expect(singleCellProgress).toEqual({ found: 1, total: 2 });

    const hint = findNextMagnifyingHint(
      ['single-cell', 'sea-sponge'],
      ['warm-ocean', ...ch1Wave1]
    );
    expect(hint).not.toBeNull();
    expect(hint?.organismId).toBe('single-cell');
    expect(hint?.catalystId).toBe('stinging-cells');

    const nudge = getMismatchFeedback('jawless-fish', 'shallow-swamp', [
      'single-cell',
      'sea-sponge',
      'flatworm',
      'jawless-fish',
    ]);
    expect(nudge).toContain('lobe-fins');

    // Same + Same combinations
    const cellPair = tryCombineAny('single-cell', 'organism', 'single-cell', 'organism');
    expect(cellPair?.resultKind).toBe('organism');
    if (cellPair?.resultKind === 'organism') {
      expect(cellPair.organism.id).toBe('sea-sponge');
    }

    const oceanPair = tryCombineAny('warm-ocean', 'catalyst', 'warm-ocean', 'catalyst');
    expect(oceanPair?.resultKind).toBe('catalyst');
    if (oceanPair?.resultKind === 'catalyst') {
      expect(oceanPair.catalyst.id).toBe('deep-ocean');
    }
  });
});
