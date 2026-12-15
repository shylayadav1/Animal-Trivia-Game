import { getAllCreatures } from '../data/creatures';
import { Creature } from '../types/critter';
import { deterministicShuffle, filterMysteryCandidates } from './puzzleEngine';
import { getLocalDateKey } from './triviaEngine';

export type RarityTier = 'common' | 'uncommon' | 'rare' | 'krillion';

export interface DiveTierInfo {
  tier: RarityTier;
  label: string;
  zone: string;
  depthMeters: number;
}

export const RARITY_INFO: Record<RarityTier, DiveTierInfo> = {
  common: {
    tier: 'common',
    label: 'Common',
    zone: 'Sunlit Shallows',
    depthMeters: 200,
  },
  uncommon: {
    tier: 'uncommon',
    label: 'Uncommon',
    zone: 'Kelp Twilight',
    depthMeters: 450,
  },
  rare: {
    tier: 'rare',
    label: 'Rare',
    zone: 'Midnight Zone',
    depthMeters: 750,
  },
  krillion: {
    tier: 'krillion',
    label: 'One in a Krillion!',
    zone: 'Abyssal Trench',
    depthMeters: 1000,
  },
};

/**
 * Household/iconic species score lower (Common / Uncommon), while niche or
 * lesser-known species score deeper ("Rare" / "One in a Krillion!").
 */
const COMMON_IDS = new Set([
  'african-elephant',
  'bald-eagle',
  'polar-bear',
  'plains-zebra',
  'hippopotamus',
  'dromedary-camel',
  'bottlenose-dolphin',
  'emperor-penguin',
  'indian-peafowl',
  'greater-flamingo',
  'mute-swan',
  'ostrich',
  'green-sea-turtle',
  'komodo-dragon',
  'nile-crocodile',
  'great-white-shark',
  'ocellaris-clownfish',
  'monarch-butterfly',
  'western-honeybee',
  'striped-skunk',
  'meerkat',
  'vampire-bat',
  'red-eyed-tree-frog',
  'axolotl',
  'three-toed-sloth',
  'sea-otter',
]);

const UNCOMMON_IDS = new Set([
  'beluga-whale',
  'red-squirrel',
  'muskox',
  'crested-porcupine',
  'snowshoe-hare',
  'burrowing-owl',
  'scarlet-macaw',
  'wild-turkey',
  'atlantic-puffin',
  'northern-mockingbird',
  'frilled-lizard',
  'poison-dart-frog',
  'gila-monster',
  'veiled-chameleon',
  'galapagos-tortoise',
  'western-diamondback',
  'emerald-tree-boa',
  'spotted-salamander',
  'fire-salamander',
  'american-bullfrog',
  'cane-toad',
  'porcupinefish',
  'blue-ringed-octopus',
  'red-lionfish',
  'giant-manta-ray',
  'lions-mane-jellyfish',
  'atlantic-herring',
  'viceroy-butterfly',
  'leafcutter-ant',
  'orchid-mantis',
  'deathstalker-scorpion',
]);

const RARE_IDS = new Set([
  'cleaner-wrasse',
  'southern-cassowary',
  'arctic-tern',
  'red-billed-oxpecker',
  'magnificent-frigatebird',
  'scarlet-kingsnake',
  'eastern-coral-snake',
  'texas-horned-lizard',
  'eastern-hognose-snake',
  'marine-iguana',
  'african-bullfrog',
  'wood-frog',
  'tomato-frog',
  'oriental-fire-bellied-toad',
  'mimic-octopus',
  'tiger-pistol-shrimp',
  'peacock-mantis-shrimp',
  'leafy-seadragon',
  'greenland-shark',
  'arctic-bumblebee',
  'bombardier-beetle',
  'io-moth',
  'peacock-spider',
  'weaver-ant',
  'sacred-scarab',
  'mound-termite',
  'honeypot-ant',
]);

export function getCreatureRarity(creature: Creature): DiveTierInfo {
  if (COMMON_IDS.has(creature.id)) return RARITY_INFO.common;
  if (UNCOMMON_IDS.has(creature.id)) return RARITY_INFO.uncommon;
  if (RARE_IDS.has(creature.id)) return RARITY_INFO.rare;
  return RARITY_INFO.krillion;
}

export interface DivePromptSpec {
  id: string;
  title: string;
  scientistTitle: string;
  constraintHint: string;
  matches: (c: Creature) => boolean;
}

export interface DivePromptInstance {
  id: string;
  title: string;
  scientistTitle: string;
  constraintHint: string;
  validIds: string[];
  quickBoard: Creature[];
  topDeepCuts: Creature[];
}

export interface DiveRound {
  id: string;
  mode: 'daily' | 'bonus';
  dateKey?: string;
  prompts: DivePromptInstance[];
}

export const DIVE_PROMPTS: DivePromptSpec[] = [
  {
    id: 'dive-ocean',
    title: 'Name an animal that lives in the Ocean',
    scientistTitle: 'Name a marine species adapted to Ocean habitats',
    constraintHint: 'Safe picks like sharks & dolphins score shallow; deep reef oddities dive far deeper.',
    matches: (c) => c.habitat === 'Ocean',
  },
  {
    id: 'dive-bird',
    title: 'Name a Bird',
    scientistTitle: 'Name a species in Class Aves',
    constraintHint: 'Everyday birds score low—dig for sneaky, poisonous, or cliff-nesting specialists!',
    matches: (c) => c.group === 'Bird',
  },
  {
    id: 'dive-bug',
    title: 'Name a Bug or Insect',
    scientistTitle: 'Name an arthropod or insect species',
    constraintHint: 'Think beyond butterflies and honeybees to score a One in a Krillion!',
    matches: (c) => c.group === 'Bug',
  },
  {
    id: 'dive-reptile',
    title: 'Name a Reptile',
    scientistTitle: 'Name a cold-blooded Reptilia species',
    constraintHint: 'Snakes, lizards, turtles, and crocs all count—obscure ones go deepest!',
    matches: (c) => c.group === 'Reptile',
  },
  {
    id: 'dive-amphibian',
    title: 'Name an Amphibian (Frog, Toad, or Salamander)',
    scientistTitle: 'Name a species in Class Amphibia',
    constraintHint: 'Look past famous tree frogs for burrowing, freezing, or leaf-mimic amphibians!',
    matches: (c) => c.group === 'Amphibian',
  },
  {
    id: 'dive-herbivore',
    title: 'Name a plant-eating animal (Herbivore)',
    scientistTitle: 'Name an obligate Herbivore consumer',
    constraintHint: 'Elephants and zebras are safe, but tiny plant-eaters and reef grazers dive deep.',
    matches: (c) => c.diet === 'Herbivore',
  },
  {
    id: 'dive-tiny',
    title: 'Name a Tiny animal (small enough to fit in your hand)',
    scientistTitle: 'Name a micro-scale (Tiny tier) animal',
    constraintHint: 'Tons of bugs, frogs, and reef critters fit—pick a lesser-known one!',
    matches: (c) => c.size === 'Tiny',
  },
  {
    id: 'dive-giant',
    title: 'Name a Giant animal',
    scientistTitle: 'Name a megafaunal (Giant tier) species',
    constraintHint: 'Elephants and polar bears are obvious—which giant ocean or desert species do you know?',
    matches: (c) => c.size === 'Giant',
  },
  {
    id: 'dive-arctic',
    title: 'Name an animal that lives in the cold Arctic',
    scientistTitle: 'Name a polar/tundra Arctic species',
    constraintHint: 'Polar bears and penguins are safe bets; rare Arctic insects and sharks score max!',
    matches: (c) => c.habitat === 'Arctic',
  },
  {
    id: 'dive-desert',
    title: 'Name a Desert survivor',
    scientistTitle: 'Name a xeric Desert-adapted species',
    constraintHint: 'Camels and meerkats sit near the surface—dig for desert frogs, spiders, and owls!',
    matches: (c) => c.habitat === 'Desert',
  },
  {
    id: 'dive-jungle',
    title: 'Name a Jungle animal',
    scientistTitle: 'Name a tropical rainforest (Jungle) species',
    constraintHint: 'Sloths and macaws are familiar; look for canopy mimics and rare jungle frogs!',
    matches: (c) => c.habitat === 'Jungle',
  },
  {
    id: 'dive-trickster',
    title: 'Name an animal that uses Disguise or a Big Bluff',
    scientistTitle: 'Name a Batesian/Müllerian mimic or Hawk-Dove bluffer',
    constraintHint: 'Animals that copy others or puff up to look scary!',
    matches: (c) =>
      c.superpowerBadge === 'Copycat' || c.superpowerBadge === 'Big Bluff',
  },
  {
    id: 'dive-warning',
    title: 'Name an animal with bright Warning Colors',
    scientistTitle: 'Name an aposematic signaler (Warning Colors)',
    constraintHint: 'Bright stripes, neon spots, or bold colors that say "Don\'t eat me!"',
    matches: (c) => c.superpowerBadge === 'Warning Colors',
  },
  {
    id: 'dive-teamwork',
    title: 'Name a Teamwork animal (Buddy Helper or Lookout)',
    scientistTitle: 'Name a mutualistic symbiont or kin-selected sentinel',
    constraintHint: 'Animals that clean, guard, or team up with partners!',
    matches: (c) =>
      c.superpowerBadge === 'Buddy Helper' ||
      c.superpowerBadge === 'Team Lookout',
  },
  {
    id: 'dive-sea-carnivore',
    title: 'Name a meat-eating Sea Creature (fish or invertebrate)',
    scientistTitle: 'Name a carnivorous non-mammalian Sea Creature',
    constraintHint: 'Great whites are common; reef octopuses, crabs, and mantis shrimp dive deeper!',
    matches: (c) => c.group === 'Sea Creature' && c.diet === 'Carnivore',
  },
  {
    id: 'dive-letter-s-p',
    title: 'Name an animal starting with the letter S or P',
    scientistTitle: 'Name any species whose common name begins with S or P',
    constraintHint: 'Think fast: Skunk and Polar Bear are common—what rare S or P critters live here?',
    matches: (c) => {
      const ch = c.commonName.trim().toUpperCase().charAt(0);
      return ch === 'S' || ch === 'P';
    },
  },
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildQuickBoard(
  valid: Creature[],
  invalid: Creature[],
  seed: number
): Creature[] {
  const byTier: Record<RarityTier, Creature[]> = {
    common: [],
    uncommon: [],
    rare: [],
    krillion: [],
  };

  for (const c of deterministicShuffle(valid, seed)) {
    byTier[getCreatureRarity(c).tier].push(c);
  }

  const pickedValid: Creature[] = [];
  const take = (arr: Creature[], max: number) => {
    for (const c of arr) {
      if (pickedValid.length >= 8 || max <= 0) break;
      if (!pickedValid.includes(c)) {
        pickedValid.push(c);
        max--;
      }
    }
  };

  // Guarantee a balanced mix of safe common picks + deep-cut Krillion picks on the quick board
  take(byTier.common, 2);
  take(byTier.uncommon, 2);
  take(byTier.rare, 2);
  take(byTier.krillion, 2);

  for (const c of deterministicShuffle(valid, seed + 13)) {
    if (pickedValid.length >= 8) break;
    if (!pickedValid.includes(c)) pickedValid.push(c);
  }

  const pickedInvalid = deterministicShuffle(invalid, seed + 29).slice(
    0,
    12 - pickedValid.length
  );

  return deterministicShuffle([...pickedValid, ...pickedInvalid], seed + 47);
}

function instantiatePrompt(
  spec: DivePromptSpec,
  creatures: Creature[],
  seed: number
): DivePromptInstance | null {
  const valid = creatures.filter((c) => spec.matches(c));
  const invalid = creatures.filter((c) => !spec.matches(c));

  if (valid.length < 6 || invalid.length < 4) return null;

  const sortedByDepth = [...valid].sort(
    (a, b) => getCreatureRarity(b).depthMeters - getCreatureRarity(a).depthMeters
  );

  return {
    id: spec.id,
    title: spec.title,
    scientistTitle: spec.scientistTitle,
    constraintHint: spec.constraintHint,
    validIds: valid.map((c) => c.id),
    quickBoard: buildQuickBoard(valid, invalid, seed),
    topDeepCuts: sortedByDepth.slice(0, 3),
  };
}

export function generateDailyDiveRound(
  dateKey: string = getLocalDateKey(),
  creatures: Creature[] = getAllCreatures()
): DiveRound {
  const seed = hashString(`animal-dive-${dateKey}`);
  const shuffledSpecs = deterministicShuffle(DIVE_PROMPTS, seed);
  const prompts: DivePromptInstance[] = [];

  for (let i = 0; i < shuffledSpecs.length && prompts.length < 5; i++) {
    const inst = instantiatePrompt(shuffledSpecs[i], creatures, seed + i * 37);
    if (inst) prompts.push(inst);
  }

  return {
    id: `dive-daily-${dateKey}`,
    mode: 'daily',
    dateKey,
    prompts,
  };
}

export function generateBonusDiveRound(
  roundNumber: number,
  creatures: Creature[] = getAllCreatures()
): DiveRound {
  const seed = hashString(`animal-dive-bonus-${roundNumber}`);
  const shuffledSpecs = deterministicShuffle(DIVE_PROMPTS, seed);
  const prompts: DivePromptInstance[] = [];

  for (let i = 0; i < shuffledSpecs.length && prompts.length < 5; i++) {
    const inst = instantiatePrompt(shuffledSpecs[i], creatures, seed + i * 53);
    if (inst) prompts.push(inst);
  }

  return {
    id: `dive-bonus-${roundNumber}`,
    mode: 'bonus',
    prompts,
  };
}

export function evaluateDivePick(
  prompt: DivePromptInstance,
  creature: Creature
): { valid: boolean; tierInfo: DiveTierInfo; reason: string } {
  const isValid = prompt.validIds.includes(creature.id);
  const tierInfo = getCreatureRarity(creature);
  if (isValid) {
    return {
      valid: true,
      tierInfo,
      reason: `${creature.emoji} ${creature.commonName} fits! +${tierInfo.depthMeters}m (${tierInfo.label})`,
    };
  }
  return {
    valid: false,
    tierInfo,
    reason: `${creature.emoji} ${creature.commonName} (${creature.group} · ${creature.habitat} · ${creature.diet}) doesn't fit — try another!`,
  };
}

export function searchDiveCandidates(
  query: string,
  creatures: Creature[] = getAllCreatures(),
  excludeIds: Iterable<string> = []
): Creature[] {
  return filterMysteryCandidates(query, creatures, {
    excludeIds,
    limit: 6,
  });
}

export function getDepthRankLabel(totalMeters: number): string {
  if (totalMeters >= 4000) return 'One in a Krillion!';
  if (totalMeters >= 3000) return 'Abyssal Explorer';
  if (totalMeters >= 2000) return 'Midnight Diver';
  if (totalMeters >= 1000) return 'Twilight Swimmer';
  if (totalMeters > 0) return 'Sunlit Plankton';
  return 'Surface Splash';
}
