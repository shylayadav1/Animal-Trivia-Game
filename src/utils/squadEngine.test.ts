import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SquadClashMode } from '../components/SquadClashMode';
import { Creature } from '../types/critter';
import {
  canAddCreatureToSquad,
  getOpponentRounds,
  getSquadEnergy,
  MAX_SQUAD_ENERGY,
  previewSquadSynergies,
  reorderSquad,
  simulateRound,
  simulateSquadRun,
  validateSquad,
} from './squadEngine';

function makeCreature(overrides: Partial<Creature> & { id: string; commonName: string }): Creature {
  return {
    emoji: '🐾',
    group: 'Mammal',
    habitat: 'Forest',
    diet: 'Herbivore',
    size: 'Small',
    superpowerBadge: 'Team Lookout',
    funFact: 'A test creature fact.',
    stats: {
      energyCost: 3,
      power: 3,
      shield: 2,
    },
    scientist: {
      scientificName: 'Testus critteris',
      taxonomicOrderAndFamily: 'Testiformes · Testidae',
      gameTheoryConcept: 'Test Concept',
      evolutionaryExplanation: 'Sentence one. Sentence two.',
    },
    ...overrides,
  };
}

describe('squadEngine: 10-Energy budget & squad ordering', () => {
  it('rejects empty squads and squads exceeding 3 creatures or 10 Energy', () => {
    expect(validateSquad([]).valid).toBe(false);

    const c4 = makeCreature({ id: 'c4', commonName: 'Cost Four', stats: { energyCost: 4, power: 5, shield: 2 } });
    const c4b = makeCreature({ id: 'c4b', commonName: 'Cost Four B', stats: { energyCost: 4, power: 5, shield: 2 } });
    const c3 = makeCreature({ id: 'c3', commonName: 'Cost Three', stats: { energyCost: 3, power: 4, shield: 2 } });
    const c2 = makeCreature({ id: 'c2', commonName: 'Cost Two', stats: { energyCost: 2, power: 3, shield: 2 } });

    expect(getSquadEnergy([c4, c4b, c3])).toBe(11);
    const overBudget = validateSquad([c4, c4b, c3]);
    expect(overBudget.valid).toBe(false);
    expect(overBudget.totalEnergy).toBe(11);
    expect(overBudget.error).toContain(`${MAX_SQUAD_ENERGY}`);

    const exactBudget = validateSquad([c4, c4b, c2]);
    expect(exactBudget.valid).toBe(true);
    expect(exactBudget.totalEnergy).toBe(10);
    expect(exactBudget.remainingEnergy).toBe(0);

    const tooMany = validateSquad([c2, c2, c2, c2]);
    expect(tooMany.valid).toBe(false);
  });

  it('prevents adding over-budget, duplicate, or 4th creature via canAddCreatureToSquad', () => {
    const cheap = makeCreature({ id: 'cheap', commonName: 'Cheap', stats: { energyCost: 3, power: 3, shield: 2 } });
    const pricey = makeCreature({ id: 'pricey', commonName: 'Pricey', stats: { energyCost: 5, power: 7, shield: 2 } });
    const mid = makeCreature({ id: 'mid', commonName: 'Mid', stats: { energyCost: 3, power: 4, shield: 2 } });

    expect(canAddCreatureToSquad([cheap], cheap).allowed).toBe(false);
    expect(canAddCreatureToSquad([pricey, mid], pricey).allowed).toBe(false);
    expect(canAddCreatureToSquad([pricey, mid], cheap).allowed).toBe(false); // 5+3+3 = 11 > 10
    expect(canAddCreatureToSquad([cheap, mid], pricey).allowed).toBe(false); // 3+3+5 = 11 > 10
    expect(canAddCreatureToSquad([cheap, mid], makeCreature({ id: 'fit', commonName: 'Fit', stats: { energyCost: 4, power: 5, shield: 2 } })).allowed).toBe(true);
  });

  it('reorders slots 1-3 cleanly', () => {
    const a = makeCreature({ id: 'a', commonName: 'Alpha' });
    const b = makeCreature({ id: 'b', commonName: 'Beta' });
    const c = makeCreature({ id: 'c', commonName: 'Gamma' });

    expect(reorderSquad([a, b, c], 0, 2).map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(reorderSquad([a, b, c], 2, 0).map((x) => x.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('squadEngine: Game-Theory Superpowers', () => {
  const normalRound = getOpponentRounds()[0]; // Round 1 Rookie Mob (isAmbush: false)
  const ambushRound = getOpponentRounds()[1]; // Round 2 Savanna Ambush (isAmbush: true)

  it('Team Lookout (Kin Selection) grants +2 Shield to all allies normally and +4 Shield in ambush rounds', () => {
    const lookout = makeCreature({
      id: 'meerkat',
      commonName: 'Meerkat',
      group: 'Mammal',
      superpowerBadge: 'Team Lookout',
      stats: { energyCost: 2, power: 3, shield: 4 },
    });
    const partner = makeCreature({
      id: 'partner',
      commonName: 'Partner',
      group: 'Bird',
      superpowerBadge: 'Big Bluff',
      stats: { energyCost: 2, power: 2, shield: 1 },
    });

    const normalLog = simulateRound([lookout, partner], normalRound);
    const lookoutStepNormal = normalLog.steps.find((s) => s.badge === 'Team Lookout');
    expect(lookoutStepNormal).toBeDefined();
    expect(lookoutStepNormal?.kidCallout).toContain('+2 Shield');
    expect(lookoutStepNormal?.scientistLabel).toContain('Kin Selection');
    expect(lookoutStepNormal?.allies[0].shield).toBe(6); // 4 + 2
    expect(lookoutStepNormal?.allies[1].shield).toBe(3); // 1 + 2

    const ambushLog = simulateRound([lookout, partner], ambushRound);
    const lookoutStepAmbush = ambushLog.steps.find(
      (s) => s.badge === 'Team Lookout' && s.actorUid === 'ally-0'
    );
    expect(lookoutStepAmbush?.kidCallout).toContain('+4 Shield');
    expect(lookoutStepAmbush?.allies[0].shield).toBe(8); // 4 + 4
    expect(lookoutStepAmbush?.allies[1].shield).toBe(5); // 1 + 4
  });

  it('Buddy Helper (Mutualism) boosts adjacent teammates of a DIFFERENT group (+2 Power / +2 Shield) and skips same-group neighbors', () => {
    const helper = makeCreature({
      id: 'wrasse',
      commonName: 'Cleaner Wrasse',
      group: 'Sea Creature',
      superpowerBadge: 'Buddy Helper',
      stats: { energyCost: 2, power: 2, shield: 3 },
    });
    const diffFront = makeCreature({
      id: 'lizard',
      commonName: 'Frilled Lizard',
      group: 'Reptile',
      superpowerBadge: 'Big Bluff',
      stats: { energyCost: 3, power: 5, shield: 2 },
    });
    const sameBack = makeCreature({
      id: 'fish-mate',
      commonName: 'Reef Tang',
      group: 'Sea Creature',
      superpowerBadge: 'Warning Colors',
      stats: { energyCost: 2, power: 3, shield: 2 },
    });

    const log = simulateRound([diffFront, helper, sameBack], normalRound);
    const buddyStep = log.steps.find((s) => s.badge === 'Buddy Helper');
    expect(buddyStep).toBeDefined();
    expect(buddyStep?.scientistLabel).toContain('Mutualism');
    // Slot 0 (Reptile) received +2 Power and +2 Shield
    expect(buddyStep?.allies[0].power).toBe(7); // 5 + 2
    expect(buddyStep?.allies[0].shield).toBe(4); // 2 + 2
    // Slot 2 (Sea Creature, same group as helper) did NOT receive Buddy Helper boost
    expect(buddyStep?.allies[2].power).toBe(3);
    expect(buddyStep?.allies[2].shield).toBe(2);

    // Also verify previewSquadSynergies reflects same-group vs diff-group
    const previews = previewSquadSynergies([helper, sameBack]);
    expect(previews[0].active).toBe(false);
  });

  it('Copycat (Mimicry) copies the higher of shield or power boost from the teammate directly in front of it', () => {
    const lookout = makeCreature({
      id: 'meerkat',
      commonName: 'Meerkat',
      group: 'Mammal',
      superpowerBadge: 'Team Lookout',
      stats: { energyCost: 2, power: 3, shield: 4 },
    });
    const copycat = makeCreature({
      id: 'viceroy',
      commonName: 'Viceroy Butterfly',
      group: 'Bug',
      superpowerBadge: 'Copycat',
      stats: { energyCost: 2, power: 2, shield: 3 },
    });

    // In normal round: Team Lookout gives +2 Shield to both -> Meerkat has shieldBoost=2, powerBoost=0.
    // Copycat in Slot 2 copies Meerkat's +2 Shield boost (total shield = 3 + 2 + 2 = 7).
    const log = simulateRound([lookout, copycat], normalRound);
    const copyStep = log.steps.find(
      (s) => s.badge === 'Copycat' && s.actorUid === 'ally-1'
    );
    expect(copyStep).toBeDefined();
    expect(copyStep?.scientistLabel).toContain('Mimicry');
    expect(copyStep?.allies[1].shield).toBe(7);
    expect(copyStep?.allies[1].power).toBe(2);

    // When Copycat is behind a teammate with NO boosts, it still mimics front's higher base trait
    const striker = makeCreature({
      id: 'eagle',
      commonName: 'Bald Eagle',
      group: 'Bird',
      superpowerBadge: 'Sneaky Thief',
      stats: { energyCost: 4, power: 6, shield: 1 },
    });
    const unbuffedLog = simulateRound([striker, copycat], normalRound);
    const mimicBaseStep = unbuffedLog.steps.find(
      (s) => s.badge === 'Copycat' && s.actorUid === 'ally-1'
    );
    expect(mimicBaseStep?.allies[1].power).toBe(5); // 2 + floor(6/2) = 5
  });

  it('Big Bluff (Hawk-Dove) reduces opposing lead Power by -3 only when enemy Power > bluffer Power', () => {
    // Round 2 lead is Savanna Caracal (power 6).
    const weakBluffer = makeCreature({
      id: 'frilled',
      commonName: 'Frilled Lizard',
      group: 'Reptile',
      superpowerBadge: 'Big Bluff',
      stats: { energyCost: 3, power: 5, shield: 2 },
    });
    const strongBluffer = makeCreature({
      id: 'giant-bluff',
      commonName: 'Giant Bluffer',
      group: 'Reptile',
      superpowerBadge: 'Big Bluff',
      stats: { energyCost: 5, power: 8, shield: 4 },
    });

    // 6 > 5 -> Big Bluff triggers, lowering enemy lead power from 6 to 3
    const triggeredLog = simulateRound([weakBluffer], ambushRound);
    const bluffStep = triggeredLog.steps.find(
      (s) => s.badge === 'Big Bluff' && s.actorUid === 'ally-0'
    );
    expect(bluffStep).toBeDefined();
    expect(bluffStep?.scientistLabel).toContain('Hawk-Dove');
    expect(bluffStep?.enemies[0].power).toBe(3);

    // 6 <= 8 -> Ally Big Bluff does NOT scare weaker enemy lead
    const notTriggeredLog = simulateRound([strongBluffer], ambushRound);
    const allyBluff = notTriggeredLog.steps.find(
      (s) => s.badge === 'Big Bluff' && s.actorUid === 'ally-0'
    );
    expect(allyBluff).toBeUndefined();
  });

  it('Sneaky Thief (Kleptoparasitism) steals 2 Shield from the opposing team at battle start', () => {
    const thief = makeCreature({
      id: 'eagle',
      commonName: 'Bald Eagle',
      group: 'Bird',
      superpowerBadge: 'Sneaky Thief',
      stats: { energyCost: 4, power: 7, shield: 2 },
    });
    const log = simulateRound([thief], ambushRound);
    const thiefStep = log.steps.find(
      (s) => s.badge === 'Sneaky Thief' && s.actorUid === 'ally-0'
    );
    expect(thiefStep).toBeDefined();
    expect(thiefStep?.scientistLabel).toContain('Kleptoparasitism');
    expect(thiefStep?.allies[0].shield).toBe(4); // 2 + 2 stolen
  });

  it('Warning Colors (Aposematism) deals +2 counter-damage when attacked by a Carnivore', () => {
    const frog = makeCreature({
      id: 'frog',
      commonName: 'Poison Dart Frog',
      group: 'Amphibian',
      diet: 'Carnivore',
      superpowerBadge: 'Warning Colors',
      stats: { energyCost: 3, power: 4, shield: 4 },
    });

    // Round 2 lead is a Carnivore (Savanna Caracal) -> counter-damage triggers
    const vsCarnivoreLog = simulateRound([frog], ambushRound);
    const counterStep = vsCarnivoreLog.steps.find(
      (s) => s.kind === 'counter' && s.actorUid === 'ally-0'
    );
    expect(counterStep).toBeDefined();
    expect(counterStep?.scientistLabel).toContain('Aposematism');
    expect(counterStep?.kidCallout).toContain('2 counter-damage');

    // Round 1 enemies are Herbivores -> ally Warning Colors does NOT trigger
    const vsHerbivoreLog = simulateRound([frog], normalRound);
    const noCounter = vsHerbivoreLog.steps.find(
      (s) => s.kind === 'counter' && s.actorUid === 'ally-0'
    );
    expect(noCounter).toBeUndefined();
  });
});

describe('squadEngine: 4-round outcome resolution', () => {
  it('simulates all 4 rounds with dual Kid & Scientist logs and resolves wins/losses', () => {
    const meerkat = makeCreature({
      id: 'meerkat',
      commonName: 'Meerkat',
      group: 'Mammal',
      diet: 'Omnivore',
      superpowerBadge: 'Team Lookout',
      stats: { energyCost: 2, power: 3, shield: 4 },
    });
    const wrasse = makeCreature({
      id: 'cleaner-wrasse',
      commonName: 'Cleaner Wrasse',
      group: 'Sea Creature',
      diet: 'Carnivore',
      superpowerBadge: 'Buddy Helper',
      stats: { energyCost: 2, power: 2, shield: 3 },
    });
    const frog = makeCreature({
      id: 'poison-dart-frog',
      commonName: 'Blue Poison Dart Frog',
      group: 'Amphibian',
      diet: 'Carnivore',
      superpowerBadge: 'Warning Colors',
      stats: { energyCost: 3, power: 5, shield: 3 },
    });

    const strongResult = simulateSquadRun([meerkat, wrasse, frog]);
    expect(strongResult.valid).toBe(true);
    expect(strongResult.totalEnergy).toBe(7);
    expect(strongResult.rounds).toHaveLength(4);
    expect(strongResult.rounds.map((r) => r.roundNumber)).toEqual([1, 2, 3, 4]);
    expect(strongResult.rounds[1].isAmbush).toBe(true);
    expect(strongResult.wins).toBeGreaterThanOrEqual(3);
    expect(strongResult.overallVictory).toBe(true);

    for (const round of strongResult.rounds) {
      expect(round.steps.length).toBeGreaterThan(0);
      for (const step of round.steps) {
        expect(step.kidCallout.trim().length).toBeGreaterThan(0);
        expect(step.scientistLabel.trim().length).toBeGreaterThan(0);
      }
      expect(round.steps[round.steps.length - 1].kind).toBe('result');
    }

    // Weak 1-unit squad should lose overall
    const weakling = makeCreature({
      id: 'tiny-bug',
      commonName: 'Tiny Bug',
      group: 'Bug',
      diet: 'Herbivore',
      superpowerBadge: 'Copycat',
      stats: { energyCost: 1, power: 1, shield: 0 },
    });
    const weakResult = simulateSquadRun([weakling]);
    expect(weakResult.valid).toBe(true);
    expect(weakResult.losses).toBeGreaterThanOrEqual(3);
    expect(weakResult.overallVictory).toBe(false);
  });
});

describe('SquadClashMode UI component', () => {
  it('drafts critters within 10 Energy, respects Explorer/Scientist viewMode, and plays battle steps', () => {
    const onUnlockCreature = vi.fn();
    const onPlaySound = vi.fn();

    const { rerender } = render(
      createElement(SquadClashMode, {
        viewMode: 'explorer',
        onUnlockCreature,
        onPlaySound,
      })
    );

    expect(screen.getByText(/Squad Clash · Build Your 3-Critter Team!/i)).toBeTruthy();

    // Quick-fill squad and verify callbacks
    fireEvent.click(screen.getByRole('button', { name: /Quick Synergy Team/i }));
    expect(onUnlockCreature).toHaveBeenCalled();
    expect(onPlaySound).toHaveBeenCalledWith('tap');

    // Rerender in scientist mode and verify scientific nomenclature appears
    rerender(
      createElement(SquadClashMode, {
        viewMode: 'scientist',
        onUnlockCreature,
        onPlaySound,
      })
    );
    expect(screen.getAllByText(/Suricata suricatta/i).length).toBeGreaterThan(0);

    // Start 4-round battle and advance steps
    fireEvent.click(screen.getByRole('button', { name: /Battle 4 Rounds!/i }));
    expect(screen.getByText(/Round 1 · Rookie Mob/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByText(/Step 2 of/i)).toBeTruthy();
  });
});
