import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CreatureGroupsMode } from '../components/CreatureGroupsMode';
import { MysteryAnimalMode } from '../components/MysteryAnimalMode';
import { getAllCreatures } from '../data/creatures';
import {
  Creature,
  CreatureDiet,
  CreatureGroup,
  CreatureHabitat,
  CreatureSize,
  SuperpowerBadge,
} from '../types/critter';
import {
  evaluateGroupGuess,
  evaluateMysteryGuess,
  filterMysteryCandidates,
  generateCreatureGroupsPuzzle,
  getAvailableCreatureGroupPuzzles,
  getMysteryHint,
  maskAnimalName,
  MAX_MYSTERY_GUESSES,
  MAX_MYSTERY_HINTS,
  validatePuzzleDisjointness,
} from './puzzleEngine';

const GROUPS: CreatureGroup[] = [
  'Mammal',
  'Bird',
  'Reptile',
  'Amphibian',
  'Sea Creature',
  'Bug',
];
const HABITATS: CreatureHabitat[] = [
  'Jungle',
  'Ocean',
  'Desert',
  'Arctic',
  'Forest',
  'Savanna',
];
const DIETS: CreatureDiet[] = ['Herbivore', 'Carnivore', 'Omnivore'];
const SIZES: CreatureSize[] = ['Tiny', 'Small', 'Medium', 'Large', 'Giant'];
const SUPERPOWERS: SuperpowerBadge[] = [
  'Copycat',
  'Buddy Helper',
  'Warning Colors',
  'Sneaky Thief',
  'Big Bluff',
  'Team Lookout',
];

function makeCreature(
  id: string,
  overrides: Partial<Creature> = {}
): Creature {
  return {
    id,
    commonName: overrides.commonName ?? id,
    emoji: overrides.emoji ?? '🐾',
    group: overrides.group ?? 'Mammal',
    habitat: overrides.habitat ?? 'Forest',
    diet: overrides.diet ?? 'Omnivore',
    size: overrides.size ?? 'Medium',
    superpowerBadge: overrides.superpowerBadge ?? 'Team Lookout',
    funFact: overrides.funFact ?? `${id} is an amazing animal in the wild.`,
    stats: overrides.stats ?? { energyCost: 3, power: 5, shield: 4 },
    scientist: overrides.scientist ?? {
      scientificName: `Genus ${id}`,
      taxonomicOrderAndFamily: 'Order · Family',
      gameTheoryConcept: 'Mutualism',
      evolutionaryExplanation:
        'This species adapts through strategic cooperation. Natural selection favors balanced traits.',
    },
  };
}

function buildTestCatalog(): Creature[] {
  const starter = getAllCreatures();
  const catalog: Creature[] = [...starter];
  let counter = 1;

  // Generate 72 diverse creatures spanning every group, habitat, diet, size, and superpower
  for (let g = 0; g < GROUPS.length; g++) {
    for (let h = 0; h < HABITATS.length; h++) {
      for (let rep = 0; rep < 2; rep++) {
        const idx = counter++;
        const id = `test-critter-${idx}`;
        const diet = DIETS[(idx + rep) % DIETS.length];
        const size = SIZES[(idx + g) % SIZES.length];
        const superpower = SUPERPOWERS[(idx + h) % SUPERPOWERS.length];
        const power = idx % 4 === 0 ? 8 : 4;
        const shield = idx % 5 === 0 ? 6 : 2;
        catalog.push(
          makeCreature(id, {
            commonName: `Test Critter ${idx}`,
            group: GROUPS[g],
            habitat: HABITATS[h],
            diet,
            size,
            superpowerBadge: superpower,
            stats: { energyCost: (idx % 5) + 1, power, shield },
          })
        );
      }
    }
  }

  return catalog;
}

describe('Mode 2: Mystery Animal autocomplete & deduction', () => {
  const meerkat = makeCreature('meerkat', {
    commonName: 'Meerkat',
    group: 'Mammal',
    habitat: 'Desert',
    diet: 'Omnivore',
    size: 'Small',
    superpowerBadge: 'Team Lookout',
    funFact:
      'Meerkats take turns standing tall on their back legs to watch for eagles!',
    scientist: {
      scientificName: 'Suricata suricatta',
      taxonomicOrderAndFamily: 'Carnivora · Herpestidae',
      gameTheoryConcept: 'Kin Selection & Sentinel Behavior',
      evolutionaryExplanation:
        'Sentinels warn close genetic relatives about eagles. Meerkats boost inclusive fitness.',
    },
  });

  const viceroy = makeCreature('viceroy-butterfly', {
    commonName: 'Viceroy Butterfly',
    group: 'Bug',
    habitat: 'Forest',
    diet: 'Herbivore',
    size: 'Tiny',
    superpowerBadge: 'Copycat',
  });

  const frilledLizard = makeCreature('frilled-lizard', {
    commonName: 'Frilled Lizard',
    group: 'Reptile',
    habitat: 'Savanna',
    diet: 'Carnivore',
    size: 'Small',
    superpowerBadge: 'Big Bluff',
  });

  const dartFrog = makeCreature('poison-dart-frog', {
    commonName: 'Blue Poison Dart Frog',
    group: 'Amphibian',
    habitat: 'Jungle',
    diet: 'Carnivore',
    size: 'Tiny',
    superpowerBadge: 'Warning Colors',
  });

  const eagle = makeCreature('bald-eagle', {
    commonName: 'Bald Eagle',
    group: 'Bird',
    habitat: 'Arctic',
    diet: 'Carnivore',
    size: 'Medium',
    superpowerBadge: 'Sneaky Thief',
  });

  const wrasse = makeCreature('cleaner-wrasse', {
    commonName: 'Cleaner Wrasse',
    group: 'Sea Creature',
    habitat: 'Ocean',
    diet: 'Carnivore',
    size: 'Tiny',
    superpowerBadge: 'Buddy Helper',
  });

  const sampleList = [
    meerkat,
    viceroy,
    frilledLizard,
    dartFrog,
    eagle,
    wrasse,
  ];

  it('filters candidates by commonName, group, habitat, and spelling typos', () => {
    expect(filterMysteryCandidates('meer', sampleList)[0].id).toBe('meerkat');
    expect(filterMysteryCandidates('Ocean', sampleList).map((c) => c.id)).toContain(
      'cleaner-wrasse'
    );
    expect(filterMysteryCandidates('Reptile', sampleList).map((c) => c.id)).toContain(
      'frilled-lizard'
    );
    // Forgiving spelling match for kids
    expect(filterMysteryCandidates('buterfly', sampleList)[0].id).toBe(
      'viceroy-butterfly'
    );
  });

  it('respects excludeIds and limit in autocomplete filtering', () => {
    const filtered = filterMysteryCandidates('', sampleList, {
      excludeIds: ['meerkat', 'bald-eagle'],
      limit: 3,
    });
    expect(filtered).toHaveLength(3);
    expect(filtered.some((c) => c.id === 'meerkat')).toBe(false);
    expect(filtered.some((c) => c.id === 'bald-eagle')).toBe(false);
  });

  it('returns green match for exact target and sets isCorrect', () => {
    const result = evaluateMysteryGuess(meerkat, meerkat);
    expect(result.isCorrect).toBe(true);
    expect(result.group.status).toBe('match');
    expect(result.habitat.status).toBe('match');
    expect(result.diet.status).toBe('match');
    expect(result.size.status).toBe('match');
    expect(result.size.direction).toBe('exact');
    expect(result.superpower.status).toBe('match');
  });

  it('returns yellow close hints for 1 size tier, Omnivore overlap, and related habitats/groups/powers', () => {
    // Frilled Lizard (Reptile, Savanna, Carnivore, Small, Big Bluff) vs Meerkat (Mammal, Desert, Omnivore, Small, Team Lookout)
    const vsMeerkat = evaluateMysteryGuess(frilledLizard, meerkat);
    expect(vsMeerkat.isCorrect).toBe(false);
    expect(vsMeerkat.group.status).toBe('miss');
    expect(vsMeerkat.habitat.status).toBe('close'); // Savanna <-> Desert
    expect(vsMeerkat.diet.status).toBe('close'); // Carnivore <-> Omnivore
    expect(vsMeerkat.size.status).toBe('match');

    // Dart Frog (Amphibian, Jungle, Tiny) vs Viceroy (Bug, Forest, Tiny, Copycat)
    const frogVsFrilled = evaluateMysteryGuess(dartFrog, frilledLizard);
    expect(frogVsFrilled.group.status).toBe('close'); // Amphibian <-> Reptile
    expect(frogVsFrilled.size.status).toBe('close'); // Tiny -> Small (1 tier away)
    expect(frogVsFrilled.size.direction).toBe('bigger');

    // Wrasse (Buddy Helper) vs Meerkat (Team Lookout)
    const wrasseVsMeerkat = evaluateMysteryGuess(wrasse, meerkat);
    expect(wrasseVsMeerkat.superpower.status).toBe('close');
    expect(wrasseVsMeerkat.size.status).toBe('close'); // Tiny -> Small
    expect(wrasseVsMeerkat.size.direction).toBe('bigger');
  });

  it('returns gray miss and Bigger/Smaller arrows when 2+ size tiers apart', () => {
    const whale = makeCreature('blue-whale', {
      commonName: 'Blue Whale',
      group: 'Sea Creature',
      habitat: 'Ocean',
      diet: 'Carnivore',
      size: 'Giant',
      superpowerBadge: 'Buddy Helper',
    });

    // Guess Giant vs Target Tiny -> miss + smaller
    const giantVsTiny = evaluateMysteryGuess(whale, viceroy);
    expect(giantVsTiny.size.status).toBe('miss');
    expect(giantVsTiny.size.direction).toBe('smaller');
    expect(giantVsTiny.diet.status).toBe('miss'); // Carnivore vs Herbivore
    expect(giantVsTiny.habitat.status).toBe('miss'); // Ocean vs Forest

    // Guess Tiny vs Target Giant -> miss + bigger
    const tinyVsGiant = evaluateMysteryGuess(viceroy, whale);
    expect(tinyVsGiant.size.status).toBe('miss');
    expect(tinyVsGiant.size.direction).toBe('bigger');
  });

  it('generates progressive Explorer and Scientist hints with masked animal names', () => {
    expect(MAX_MYSTERY_GUESSES).toBe(6);
    expect(MAX_MYSTERY_HINTS).toBe(4);

    const hint1Explorer = getMysteryHint(meerkat, 1, 'explorer');
    expect(hint1Explorer.activeText.toLowerCase()).not.toContain('meerkat');
    expect(hint1Explorer.activeText).toContain('this mystery animal');

    const hint1Scientist = getMysteryHint(meerkat, 1, 'scientist');
    expect(hint1Scientist.activeText).toContain('Carnivora · Herpestidae');
    expect(hint1Scientist.activeText).toContain('Kin Selection');

    const hint3Explorer = getMysteryHint(meerkat, 3, 'explorer');
    expect(hint3Explorer.activeText).toContain('"M"');

    const hint3Scientist = getMysteryHint(meerkat, 3, 'scientist');
    expect(hint3Scientist.activeText).toContain('Suricata suricatta');

    expect(maskAnimalName('Meerkats watch the sky!', 'Meerkat')).not.toMatch(
      /meerkat/i
    );
  });
});

describe('Mode 3: Creature Groups (Junior 3x3 & Master 4x4)', () => {
  const catalog = buildTestCatalog();

  it('generates multiple rotating Junior (3x3) puzzles with 5 max mistakes and strictly disjoint categories', () => {
    const juniorPuzzles = getAvailableCreatureGroupPuzzles('junior', catalog);
    expect(juniorPuzzles.length).toBeGreaterThanOrEqual(4);

    for (const puzzle of juniorPuzzles) {
      expect(puzzle.difficulty).toBe('junior');
      expect(puzzle.gridSize).toBe(3);
      expect(puzzle.groupCount).toBe(3);
      expect(puzzle.maxMistakes).toBe(5);
      expect(puzzle.categories).toHaveLength(3);
      expect(puzzle.tiles).toHaveLength(9);
      expect(validatePuzzleDisjointness(puzzle, catalog)).toBe(true);
    }

    const p0 = generateCreatureGroupsPuzzle('junior', 0, catalog);
    const p1 = generateCreatureGroupsPuzzle('junior', 1, catalog);
    expect(p0.id).not.toBe(p1.id);
  });

  it('generates multiple rotating Master (4x4) puzzles with 4 max mistakes and strictly disjoint categories', () => {
    const masterPuzzles = getAvailableCreatureGroupPuzzles('master', catalog);
    expect(masterPuzzles.length).toBeGreaterThanOrEqual(4);

    for (const puzzle of masterPuzzles) {
      expect(puzzle.difficulty).toBe('master');
      expect(puzzle.gridSize).toBe(4);
      expect(puzzle.groupCount).toBe(4);
      expect(puzzle.maxMistakes).toBe(4);
      expect(puzzle.categories).toHaveLength(4);
      expect(puzzle.tiles).toHaveLength(16);
      expect(validatePuzzleDisjointness(puzzle, catalog)).toBe(true);
    }

    const p0 = generateCreatureGroupsPuzzle('master', 0, catalog);
    const p1 = generateCreatureGroupsPuzzle('master', 1, catalog);
    expect(p0.id).not.toBe(p1.id);
  });

  it('evaluates exact matches, "One away!" guesses, incorrect guesses, and invalid selection sizes', () => {
    const junior = generateCreatureGroupsPuzzle('junior', 0, catalog);
    const catA = junior.categories[0];
    const catB = junior.categories[1];

    // Invalid count
    const tooFew = evaluateGroupGuess(junior, [catA.creatureIds[0]], []);
    expect(tooFew.status).toBe('invalid');

    // Exact match
    const exact = evaluateGroupGuess(junior, catA.creatureIds, []);
    expect(exact.status).toBe('correct');
    expect(exact.matchedCategory?.id).toBe(catA.id);

    // One away (2 from catB + 1 from catA)
    const oneAway = evaluateGroupGuess(
      junior,
      [catB.creatureIds[0], catB.creatureIds[1], catA.creatureIds[0]],
      []
    );
    expect(oneAway.status).toBe('one-away');
    expect(oneAway.message.toLowerCase()).toContain('one away');

    // Wrong guess (1 from each of 3 categories)
    const catC = junior.categories[2];
    const wrong = evaluateGroupGuess(
      junior,
      [catA.creatureIds[0], catB.creatureIds[0], catC.creatureIds[0]],
      []
    );
    expect(wrong.status).toBe('incorrect');
  });

  it('also verifies real creatures.json puzzles when full dataset is present', () => {
    const realCreatures = getAllCreatures();
    if (realCreatures.length >= 16) {
      const jr = getAvailableCreatureGroupPuzzles('junior', realCreatures);
      const ms = getAvailableCreatureGroupPuzzles('master', realCreatures);
      expect(jr.length).toBeGreaterThanOrEqual(2);
      expect(ms.length).toBeGreaterThanOrEqual(2);
      jr.forEach((p) => expect(validatePuzzleDisjointness(p, realCreatures)).toBe(true));
      ms.forEach((p) => expect(validatePuzzleDisjointness(p, realCreatures)).toBe(true));
    }
  });
});

describe('Mode 2 & 3 UI components', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders MysteryAnimalMode with autocomplete search, hint button, and guess tracking', () => {
    const onUnlockCreature = vi.fn();
    const onPlaySound = vi.fn();

    render(
      createElement(MysteryAnimalMode, {
        viewMode: 'explorer',
        onUnlockCreature,
        onPlaySound,
      })
    );

    expect(screen.getByRole('heading', { name: /Mystery Animal/i })).toBeTruthy();

    const hintBtn = screen.getByRole('button', { name: /Give Me a Hint/i });
    fireEvent.click(hintBtn);
    expect(screen.getByText(/Hint #1:/i)).toBeTruthy();
    expect(onPlaySound).toHaveBeenCalledWith('tap');

    const input = screen.getByLabelText(/Search mystery animal candidates/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Meerkat' } });

    const option = screen.getByRole('option', { name: /Meerkat/i });
    fireEvent.click(option);

    expect(screen.getByText('#1')).toBeTruthy();
  });

  it('renders CreatureGroupsMode with Junior (3x3) and Master (4x4) toggle', () => {
    const onUnlockCreature = vi.fn();
    const onPlaySound = vi.fn();

    render(
      createElement(CreatureGroupsMode, {
        viewMode: 'scientist',
        onUnlockCreature,
        onPlaySound,
      })
    );

    expect(screen.getByRole('heading', { name: /Creature Groups/i })).toBeTruthy();
    const juniorBtn = screen.getByRole('button', { name: /Junior \(3×3\)/i });
    const masterBtn = screen.getByRole('button', { name: /Master \(4×4\)/i });
    expect(juniorBtn.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(masterBtn);
    expect(masterBtn.getAttribute('aria-pressed')).toBe('true');
    expect(onPlaySound).toHaveBeenCalledWith('tap');
  });
});
