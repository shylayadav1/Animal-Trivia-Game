import { describe, expect, it } from 'vitest';
import {
  CREATURES,
  getAllCreatures,
  getCreatureById,
  searchCreatures,
} from './creatures';
import type {
  CreatureDiet,
  CreatureGroup,
  CreatureHabitat,
  CreatureSize,
  SuperpowerBadge,
} from '../types/critter';

const VALID_GROUPS: CreatureGroup[] = [
  'Mammal',
  'Bird',
  'Reptile',
  'Amphibian',
  'Sea Creature',
  'Bug',
];

const VALID_HABITATS: CreatureHabitat[] = [
  'Jungle',
  'Ocean',
  'Desert',
  'Arctic',
  'Forest',
  'Savanna',
];

const VALID_DIETS: CreatureDiet[] = ['Herbivore', 'Carnivore', 'Omnivore'];

const VALID_SIZES: CreatureSize[] = [
  'Tiny',
  'Small',
  'Medium',
  'Large',
  'Giant',
];

const VALID_BADGES: SuperpowerBadge[] = [
  'Copycat',
  'Buddy Helper',
  'Warning Colors',
  'Sneaky Thief',
  'Big Bluff',
  'Team Lookout',
];

const STARTER_IDS = [
  'meerkat',
  'viceroy-butterfly',
  'cleaner-wrasse',
  'frilled-lizard',
  'poison-dart-frog',
  'bald-eagle',
];

function countSentences(text: string): number {
  return text
    .trim()
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
}

describe('Critter Clash Creature Dataset', () => {
  it('contains at least 90 unique real creatures and preserves all 6 starter IDs', () => {
    const all = getAllCreatures();
    expect(all.length).toBeGreaterThanOrEqual(90);
    expect(all.length).toBe(CREATURES.length);

    const ids = all.map((c) => c.id);
    const commonNames = all.map((c) => c.commonName.toLowerCase());
    const scientificNames = all.map((c) =>
      c.scientist.scientificName.toLowerCase()
    );

    expect(new Set(ids).size).toBe(all.length);
    expect(new Set(commonNames).size).toBe(all.length);
    expect(new Set(scientificNames).size).toBe(all.length);

    for (const starterId of STARTER_IDS) {
      const found = getCreatureById(starterId);
      expect(found, `Missing starter creature: ${starterId}`).toBeDefined();
      expect(found?.id).toBe(starterId);
    }
  });

  it('uses valid enum values and covers every group, habitat, diet, size, and superpower badge', () => {
    const all = getAllCreatures();

    for (const c of all) {
      expect(VALID_GROUPS).toContain(c.group);
      expect(VALID_HABITATS).toContain(c.habitat);
      expect(VALID_DIETS).toContain(c.diet);
      expect(VALID_SIZES).toContain(c.size);
      expect(VALID_BADGES).toContain(c.superpowerBadge);
    }

    for (const group of VALID_GROUPS) {
      expect(all.some((c) => c.group === group)).toBe(true);
    }
    for (const habitat of VALID_HABITATS) {
      expect(all.some((c) => c.habitat === habitat)).toBe(true);
    }
    for (const diet of VALID_DIETS) {
      expect(all.some((c) => c.diet === diet)).toBe(true);
    }
    for (const size of VALID_SIZES) {
      expect(all.some((c) => c.size === size)).toBe(true);
    }
    for (const badge of VALID_BADGES) {
      expect(all.some((c) => c.superpowerBadge === badge)).toBe(true);
    }
  });

  it('keeps all stats within integer game-balance bounds', () => {
    for (const c of getAllCreatures()) {
      expect(Number.isInteger(c.stats.energyCost)).toBe(true);
      expect(c.stats.energyCost).toBeGreaterThanOrEqual(1);
      expect(c.stats.energyCost).toBeLessThanOrEqual(5);

      expect(Number.isInteger(c.stats.power)).toBe(true);
      expect(c.stats.power).toBeGreaterThanOrEqual(1);
      expect(c.stats.power).toBeLessThanOrEqual(10);

      expect(Number.isInteger(c.stats.shield)).toBe(true);
      expect(c.stats.shield).toBeGreaterThanOrEqual(0);
      expect(c.stats.shield).toBeLessThanOrEqual(8);
    }
  });

  it('has non-empty kid-layer and scientist-layer fields with expected sentence structure', () => {
    for (const c of getAllCreatures()) {
      expect(c.id.trim().length).toBeGreaterThan(0);
      expect(c.commonName.trim().length).toBeGreaterThan(0);
      expect(c.emoji.trim().length).toBeGreaterThan(0);
      expect(c.funFact.trim().length).toBeGreaterThan(10);
      expect(countSentences(c.funFact)).toBe(1);

      expect(c.scientist.scientificName.trim().length).toBeGreaterThan(3);
      expect(c.scientist.taxonomicOrderAndFamily.trim()).toContain('·');
      expect(c.scientist.gameTheoryConcept.trim().length).toBeGreaterThan(3);
      expect(
        c.scientist.evolutionaryExplanation.trim().length
      ).toBeGreaterThan(20);
      expect(countSentences(c.scientist.evolutionaryExplanation)).toBe(2);
    }
  });

  it('filters creatures accurately via searchCreatures()', () => {
    const all = getAllCreatures();
    expect(searchCreatures('').length).toBe(all.length);
    expect(searchCreatures('   ').length).toBe(all.length);

    const meerkatMatches = searchCreatures('suricata');
    expect(meerkatMatches.some((c) => c.id === 'meerkat')).toBe(true);

    const mimicMatches = searchCreatures('Copycat');
    expect(mimicMatches.length).toBeGreaterThan(0);
    expect(mimicMatches.every((c) => c.superpowerBadge === 'Copycat')).toBe(
      true
    );

    const arcticMatches = searchCreatures('arctic');
    expect(arcticMatches.length).toBeGreaterThan(0);
    expect(
      arcticMatches.every(
        (c) =>
          c.habitat === 'Arctic' ||
          c.commonName.toLowerCase().includes('arctic') ||
          c.scientist.scientificName.toLowerCase().includes('arctic')
      )
    ).toBe(true);

    const savannaMatches = searchCreatures('savanna');
    expect(savannaMatches.length).toBeGreaterThan(0);
    expect(
      savannaMatches.every(
        (c) =>
          c.habitat === 'Savanna' ||
          c.commonName.toLowerCase().includes('savanna')
      )
    ).toBe(true);

    const mammalMatches = searchCreatures('Mammal');
    expect(mammalMatches.length).toBe(16);
    expect(mammalMatches.every((c) => c.group === 'Mammal')).toBe(true);

    expect(searchCreatures('zzzz-nonexistent-critter-999')).toEqual([]);
  });
});
