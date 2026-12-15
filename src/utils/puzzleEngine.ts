import { getAllCreatures } from '../data/creatures';
import {
  Creature,
  CreatureDiet,
  CreatureGroup,
  CreatureHabitat,
  CreatureSize,
  SuperpowerBadge,
  ViewMode,
} from '../types/critter';

// ============================================================================
// Mode 2: Mystery Animal (6-Guess Deduction Engine)
// ============================================================================

export const MAX_MYSTERY_GUESSES = 6;
export const MAX_MYSTERY_HINTS = 4;

export type ComparisonStatus = 'match' | 'close' | 'miss';
export type SizeDirection = 'exact' | 'bigger' | 'smaller';

export interface AttributeComparison<T extends string = string> {
  label: string;
  guessValue: T;
  targetValue: T;
  status: ComparisonStatus;
  reason?: string;
}

export interface SizeComparison extends AttributeComparison<CreatureSize> {
  direction: SizeDirection;
}

export interface MysteryGuessResult {
  guess: Creature;
  isCorrect: boolean;
  group: AttributeComparison<CreatureGroup>;
  habitat: AttributeComparison<CreatureHabitat>;
  diet: AttributeComparison<CreatureDiet>;
  size: SizeComparison;
  superpower: AttributeComparison<SuperpowerBadge>;
}

export interface MysteryHint {
  level: number;
  title: string;
  explorerText: string;
  scientistText: string;
  activeText: string;
}

const SIZE_ORDER: readonly CreatureSize[] = [
  'Tiny',
  'Small',
  'Medium',
  'Large',
  'Giant',
];

const CLOSE_HABITAT_PAIRS: ReadonlyArray<readonly [CreatureHabitat, CreatureHabitat]> = [
  ['Jungle', 'Forest'],
  ['Desert', 'Savanna'],
];

const CLOSE_GROUP_PAIRS: ReadonlyArray<readonly [CreatureGroup, CreatureGroup]> = [
  ['Reptile', 'Amphibian'],
];

const CLOSE_SUPERPOWER_PAIRS: ReadonlyArray<readonly [SuperpowerBadge, SuperpowerBadge]> = [
  ['Buddy Helper', 'Team Lookout'],
  ['Copycat', 'Big Bluff'],
];

function isPairClose<T extends string>(
  a: T,
  b: T,
  pairs: ReadonlyArray<readonly [T, T]>
): boolean {
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

export function compareGroup(
  guess: CreatureGroup,
  target: CreatureGroup
): AttributeComparison<CreatureGroup> {
  if (guess === target) {
    return {
      label: 'Group',
      guessValue: guess,
      targetValue: target,
      status: 'match',
      reason: 'Exact group match!',
    };
  }
  if (isPairClose(guess, target, CLOSE_GROUP_PAIRS)) {
    return {
      label: 'Group',
      guessValue: guess,
      targetValue: target,
      status: 'close',
      reason: 'Cold-blooded cousins!',
    };
  }
  return {
    label: 'Group',
    guessValue: guess,
    targetValue: target,
    status: 'miss',
  };
}

export function compareHabitat(
  guess: CreatureHabitat,
  target: CreatureHabitat
): AttributeComparison<CreatureHabitat> {
  if (guess === target) {
    return {
      label: 'Home',
      guessValue: guess,
      targetValue: target,
      status: 'match',
      reason: 'Same habitat!',
    };
  }
  if (isPairClose(guess, target, CLOSE_HABITAT_PAIRS)) {
    const reason =
      guess === 'Jungle' || guess === 'Forest'
        ? 'Both leafy tree homes!'
        : 'Both sunny, dry lands!';
    return {
      label: 'Home',
      guessValue: guess,
      targetValue: target,
      status: 'close',
      reason,
    };
  }
  return {
    label: 'Home',
    guessValue: guess,
    targetValue: target,
    status: 'miss',
  };
}

export function compareDiet(
  guess: CreatureDiet,
  target: CreatureDiet
): AttributeComparison<CreatureDiet> {
  if (guess === target) {
    return {
      label: 'Diet',
      guessValue: guess,
      targetValue: target,
      status: 'match',
      reason: 'Same diet!',
    };
  }
  if (guess === 'Omnivore' || target === 'Omnivore') {
    return {
      label: 'Diet',
      guessValue: guess,
      targetValue: target,
      status: 'close',
      reason: 'Omnivore diet overlap!',
    };
  }
  return {
    label: 'Diet',
    guessValue: guess,
    targetValue: target,
    status: 'miss',
  };
}

export function compareSize(
  guess: CreatureSize,
  target: CreatureSize
): SizeComparison {
  const guessIndex = SIZE_ORDER.indexOf(guess);
  const targetIndex = SIZE_ORDER.indexOf(target);
  const diff = targetIndex - guessIndex;

  if (diff === 0) {
    return {
      label: 'Size',
      guessValue: guess,
      targetValue: target,
      status: 'match',
      direction: 'exact',
      reason: 'Exact size!',
    };
  }

  const direction: SizeDirection = diff > 0 ? 'bigger' : 'smaller';
  const status: ComparisonStatus = Math.abs(diff) === 1 ? 'close' : 'miss';
  return {
    label: 'Size',
    guessValue: guess,
    targetValue: target,
    status,
    direction,
    reason:
      status === 'close'
        ? `1 step ${direction}!`
        : `Go ${direction}!`,
  };
}

export function compareSuperpower(
  guess: SuperpowerBadge,
  target: SuperpowerBadge
): AttributeComparison<SuperpowerBadge> {
  if (guess === target) {
    return {
      label: 'Superpower',
      guessValue: guess,
      targetValue: target,
      status: 'match',
      reason: 'Same superpower!',
    };
  }
  if (isPairClose(guess, target, CLOSE_SUPERPOWER_PAIRS)) {
    const reason =
      guess === 'Buddy Helper' || guess === 'Team Lookout'
        ? 'Both teamwork powers!'
        : 'Both clever trickster powers!';
    return {
      label: 'Superpower',
      guessValue: guess,
      targetValue: target,
      status: 'close',
      reason,
    };
  }
  return {
    label: 'Superpower',
    guessValue: guess,
    targetValue: target,
    status: 'miss',
  };
}

export function evaluateMysteryGuess(
  guess: Creature,
  target: Creature
): MysteryGuessResult {
  return {
    guess,
    isCorrect: guess.id === target.id,
    group: compareGroup(guess.group, target.group),
    habitat: compareHabitat(guess.habitat, target.habitat),
    diet: compareDiet(guess.diet, target.diet),
    size: compareSize(guess.size, target.size),
    superpower: compareSuperpower(guess.superpowerBadge, target.superpowerBadge),
  };
}

function isSubsequenceMatch(query: string, target: string): boolean {
  let qi = 0;
  for (let ti = 0; ti < target.length && qi < query.length; ti++) {
    if (target[ti] === query[qi]) qi++;
  }
  return qi === query.length;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function scoreCandidate(creature: Creature, query: string): number {
  const name = creature.commonName.toLowerCase();
  const group = creature.group.toLowerCase();
  const habitat = creature.habitat.toLowerCase();

  if (name === query) return 1000;
  if (name.startsWith(query)) return 800;

  const words = name.split(/[\s-]+/);
  if (words.some((w) => w.startsWith(query))) return 700;
  if (name.includes(query)) return 600;

  if (group.startsWith(query)) return 450;
  if (habitat.startsWith(query)) return 420;
  if (group.includes(query)) return 350;
  if (habitat.includes(query)) return 320;

  // Forgiving spelling support for kids (e.g. "buterfly", "merkat", "freg")
  if (query.length >= 3) {
    const maxDist = query.length <= 4 ? 1 : 2;
    const bestWordDist = Math.min(
      levenshtein(query, name),
      ...words.map((w) => levenshtein(query, w))
    );
    if (bestWordDist <= maxDist) {
      return 250 - bestWordDist * 30;
    }
    if (isSubsequenceMatch(query, name.replace(/\s+/g, ''))) {
      return 120;
    }
  }

  return 0;
}

export interface FilterCandidatesOptions {
  excludeIds?: Iterable<string>;
  limit?: number;
}

export function filterMysteryCandidates(
  query: string,
  creatures: Creature[] = getAllCreatures(),
  options?: FilterCandidatesOptions
): Creature[] {
  const excluded = new Set(options?.excludeIds ?? []);
  const pool = creatures.filter((c) => !excluded.has(c.id));
  const q = query.trim().toLowerCase();

  if (!q) {
    const sorted = [...pool].sort((a, b) =>
      a.commonName.localeCompare(b.commonName)
    );
    return options?.limit ? sorted.slice(0, options.limit) : sorted;
  }

  const ranked = pool
    .map((creature) => ({ creature, score: scoreCandidate(creature, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.creature.commonName.localeCompare(b.creature.commonName);
    })
    .map((entry) => entry.creature);

  return options?.limit ? ranked.slice(0, options.limit) : ranked;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function maskAnimalName(text: string, commonName: string): string {
  let masked = text;
  const fullName = commonName.trim();
  if (fullName) {
    masked = masked.replace(
      new RegExp(`\\b${escapeRegex(fullName)}(?:s|es)?\\b`, 'gi'),
      'this mystery animal'
    );
  }
  const parts = fullName.split(/[\s-]+/).filter((p) => p.length >= 4);
  const lastWord = parts[parts.length - 1];
  if (lastWord && lastWord.toLowerCase() !== fullName.toLowerCase()) {
    masked = masked.replace(
      new RegExp(`\\b${escapeRegex(lastWord)}(?:s|es)?\\b`, 'gi'),
      'this critter'
    );
  }
  return masked;
}

export function getMysteryHint(
  target: Creature,
  hintLevel: number,
  viewMode: ViewMode = 'explorer'
): MysteryHint {
  const level = Math.max(1, Math.min(MAX_MYSTERY_HINTS, hintLevel));
  const firstLetter = target.commonName.trim().charAt(0).toUpperCase();
  const wordCount = target.commonName.trim().split(/\s+/).length;
  const maskedFact = maskAnimalName(target.funFact, target.commonName);
  const maskedEvo = maskAnimalName(
    target.scientist.evolutionaryExplanation,
    target.commonName
  );

  let title = '';
  let explorerText = '';
  let scientistText = '';

  switch (level) {
    case 1:
      title = 'Field Fact Clue';
      explorerText = maskedFact;
      scientistText = `Taxonomy: ${target.scientist.taxonomicOrderAndFamily} · Strategy: ${target.scientist.gameTheoryConcept}.`;
      break;
    case 2:
      title = 'Habitat & Superpower Clue';
      explorerText = `Lives in the ${target.habitat}, eats as a ${target.diet}, and uses the "${target.superpowerBadge}" superpower!`;
      scientistText = `${maskedEvo}`;
      break;
    case 3:
      title = 'Name Letter Clue';
      explorerText = `Starts with the letter "${firstLetter}" (${wordCount} ${
        wordCount === 1 ? 'word' : 'words'
      }, ${target.commonName.length} characters).`;
      scientistText = `Binomial nomenclature: ${target.scientist.scientificName} (common name starts with "${firstLetter}").`;
      break;
    case 4:
    default:
      title = 'Final Spotlight Clue';
      explorerText = `Begins with "${target.commonName.slice(0, 2)}..." — it is a ${target.size} ${target.group}!`;
      scientistText = `${target.scientist.scientificName} · ${target.group} · ${target.habitat} · ${target.size} · ${target.diet}.`;
      break;
  }

  return {
    level,
    title,
    explorerText,
    scientistText,
    activeText: viewMode === 'scientist' ? scientistText : explorerText,
  };
}

export function pickMysteryTarget(
  creatures: Creature[] = getAllCreatures(),
  excludeId?: string,
  randomFn: () => number = Math.random
): Creature {
  if (creatures.length === 0) {
    throw new Error('Cannot pick mystery target from an empty creature list.');
  }
  const pool = excludeId
    ? creatures.filter((c) => c.id !== excludeId)
    : creatures;
  const candidates = pool.length > 0 ? pool : creatures;
  const index = Math.floor(randomFn() * candidates.length) % candidates.length;
  return candidates[index];
}

export function getMysteryTargetByIndex(
  index: number,
  creatures: Creature[] = getAllCreatures()
): Creature {
  if (creatures.length === 0) {
    throw new Error('Cannot pick mystery target from an empty creature list.');
  }
  const safeIndex = ((index % creatures.length) + creatures.length) % creatures.length;
  return creatures[safeIndex];
}

// ============================================================================
// Mode 3: Creature Groups (Connections-Style 3x3 Junior & 4x4 Master)
// ============================================================================

export type PuzzleDifficulty = 'junior' | 'master';
export type GroupTierColor = 'yellow' | 'green' | 'blue' | 'purple';

export interface CreatureGroupCategory {
  id: string;
  explorerTitle: string;
  scientistTitle: string;
  explorerExplanation: string;
  scientistExplanation: string;
  color: GroupTierColor;
  creatureIds: string[];
}

export interface CreatureGroupsPuzzle {
  id: string;
  difficulty: PuzzleDifficulty;
  title: string;
  gridSize: 3 | 4;
  groupCount: 3 | 4;
  maxMistakes: 5 | 4;
  categories: CreatureGroupCategory[];
  tiles: Creature[];
}

export interface GroupGuessEvaluation {
  status: 'correct' | 'one-away' | 'incorrect' | 'invalid';
  matchedCategory?: CreatureGroupCategory;
  message: string;
  scientistMessage: string;
}

interface CategorySpec {
  id: string;
  explorerTitle: string;
  scientistTitle: string;
  explorerExplanation: string;
  scientistExplanation: string;
  color: GroupTierColor;
  matches: (c: Creature) => boolean;
}

interface PuzzleTemplate {
  id: string;
  difficulty: PuzzleDifficulty;
  title: string;
  categories: CategorySpec[];
}

// Reusable category predicates
const catOcean = (color: GroupTierColor): CategorySpec => ({
  id: 'ocean-swimmers',
  explorerTitle: 'Ocean Swimmers',
  scientistTitle: 'Marine & Pelagic Fauna',
  explorerExplanation: 'All of these animals call the salty ocean their home!',
  scientistExplanation: 'Species adapted to marine pelagic, reef, or coastal ocean habitats.',
  color,
  matches: (c) => c.habitat === 'Ocean',
});

const catJungle = (color: GroupTierColor): CategorySpec => ({
  id: 'jungle-explorers',
  explorerTitle: 'Jungle Explorers',
  scientistTitle: 'Tropical Rainforest Guild',
  explorerExplanation: 'These critters thrive among leafy, rainy jungle trees!',
  scientistExplanation: 'Taxa inhabiting humid tropical rainforest canopies and understories.',
  color,
  matches: (c) => c.habitat === 'Jungle',
});

const catDesert = (color: GroupTierColor): CategorySpec => ({
  id: 'desert-adapters',
  explorerTitle: 'Desert Survivors',
  scientistTitle: 'Xeric Desert Adapters',
  explorerExplanation: 'Hot sun and dry sand? No problem for these desert pros!',
  scientistExplanation: 'Organisms exhibiting water-conservation and thermoregulatory traits for xeric biomes.',
  color,
  matches: (c) => c.habitat === 'Desert',
});

const catArctic = (color: GroupTierColor): CategorySpec => ({
  id: 'arctic-crew',
  explorerTitle: 'Chilly Arctic Crew',
  scientistTitle: 'Polar & Tundra Specialists',
  explorerExplanation: 'Built for snow, ice, and freezing Arctic winds!',
  scientistExplanation: 'Cold-adapted polar taxa with specialized insulation or seasonal crypsis.',
  color,
  matches: (c) => c.habitat === 'Arctic',
});

const catForest = (color: GroupTierColor): CategorySpec => ({
  id: 'forest-dwellers',
  explorerTitle: 'Forest Dwellers',
  scientistTitle: 'Temperate Woodland Fauna',
  explorerExplanation: 'You can spot these critters hiding in shady woodland forests!',
  scientistExplanation: 'Species occupying temperate forest strata and woodland ecosystems.',
  color,
  matches: (c) => c.habitat === 'Forest',
});

const catSavanna = (color: GroupTierColor): CategorySpec => ({
  id: 'savanna-squad',
  explorerTitle: 'Savanna Squad',
  scientistTitle: 'Open Grassland & Savanna Guild',
  explorerExplanation: 'These animals roam wide, sunny grasslands!',
  scientistExplanation: 'Taxa adapted to open savanna plains with patchy tree cover.',
  color,
  matches: (c) => c.habitat === 'Savanna',
});

const catHerbivores = (color: GroupTierColor): CategorySpec => ({
  id: 'awesome-herbivores',
  explorerTitle: 'Plant Eaters (Herbivores)',
  scientistTitle: 'Strictly Herbivorous Consumers',
  explorerExplanation: 'These animals eat plants, leaves, fruit, grass, or nectar!',
  scientistExplanation: 'Primary consumers obtaining energy exclusively from plant and algal matter.',
  color,
  matches: (c) => c.diet === 'Herbivore',
});

const catCarnivores = (color: GroupTierColor): CategorySpec => ({
  id: 'fierce-carnivores',
  explorerTitle: 'Meat Eaters (Carnivores)',
  scientistTitle: 'Obligate & Active Carnivores',
  explorerExplanation: 'These predators hunt or catch other critters for dinner!',
  scientistExplanation: 'Predatory consumers deriving nutrition from animal tissue.',
  color,
  matches: (c) => c.diet === 'Carnivore',
});

const catOmnivores = (color: GroupTierColor): CategorySpec => ({
  id: 'eat-it-all-omnivores',
  explorerTitle: 'Plant & Meat Eaters (Omnivores)',
  scientistTitle: 'Opportunistic Omnivores',
  explorerExplanation: 'Not picky! These critters eat both plants and meat.',
  scientistExplanation: 'Trophic generalists consuming both plant matter and animal prey.',
  color,
  matches: (c) => c.diet === 'Omnivore',
});

const catCopycats = (color: GroupTierColor): CategorySpec => ({
  id: 'copycat-crew',
  explorerTitle: 'Copycat Crew',
  scientistTitle: 'Batesian & Müllerian Mimics',
  explorerExplanation: 'Clever copycats that imitate another creature’s look or trick!',
  scientistExplanation: 'Species using adaptive mimicry signals to deter predators or deceive targets.',
  color,
  matches: (c) => c.superpowerBadge === 'Copycat',
});

const catBuddyHelpers = (color: GroupTierColor): CategorySpec => ({
  id: 'buddy-helpers',
  explorerTitle: 'Buddy Helpers',
  scientistTitle: 'Mutualistic Symbionts',
  explorerExplanation: 'Kind teammates that help other animals stay healthy or safe!',
  scientistExplanation: 'Participants in interspecific mutualism generating reciprocal fitness payoffs.',
  color,
  matches: (c) => c.superpowerBadge === 'Buddy Helper',
});

const catWarningColors = (color: GroupTierColor): CategorySpec => ({
  id: 'warning-colors',
  explorerTitle: 'Warning-Color Crew',
  scientistTitle: 'Aposematic Signalers',
  explorerExplanation: 'Bright colors warn predators: "Stay back, I am dangerous or yucky!"',
  scientistExplanation: 'Organisms displaying honest aposematic coloration backed by chemical or physical defenses.',
  color,
  matches: (c) => c.superpowerBadge === 'Warning Colors',
});

const catSneakyThieves = (color: GroupTierColor): CategorySpec => ({
  id: 'sneaky-thieves',
  explorerTitle: 'Sneaky Thieves',
  scientistTitle: 'Kleptoparasites & Scroungers',
  explorerExplanation: 'Sneaky critters that swipe food or treasure from others!',
  scientistExplanation: 'Producer-scrounger strategists practicing kleptoparasitism to save foraging energy.',
  color,
  matches: (c) => c.superpowerBadge === 'Sneaky Thief',
});

const catBigBluff = (color: GroupTierColor): CategorySpec => ({
  id: 'big-bluffers',
  explorerTitle: 'Big Bluffers',
  scientistTitle: 'Hawk-Dove Threat Displayers',
  explorerExplanation: 'They puff up, hiss, or flash patterns to scare away bigger bullies!',
  scientistExplanation: 'Signaling strategists using deimatic bluffs to win Hawk-Dove contests without injury.',
  color,
  matches: (c) => c.superpowerBadge === 'Big Bluff',
});

const catTeamLookout = (color: GroupTierColor): CategorySpec => ({
  id: 'team-lookouts',
  explorerTitle: 'Team Lookouts',
  scientistTitle: 'Kin-Selected Sentinels',
  explorerExplanation: 'Alert guards that shout warning calls to protect their whole group!',
  scientistExplanation: 'Cooperative sentinels boosting inclusive fitness through alarm-call kin selection.',
  color,
  matches: (c) => c.superpowerBadge === 'Team Lookout',
});

const catMammals = (color: GroupTierColor): CategorySpec => ({
  id: 'furry-mammals',
  explorerTitle: 'Furry Mammals',
  scientistTitle: 'Class Mammalia',
  explorerExplanation: 'Warm-blooded mammals that have fur or hair!',
  scientistExplanation: 'Vertebrates in class Mammalia characterized by endothermy and hair.',
  color,
  matches: (c) => c.group === 'Mammal',
});

const catBirds = (color: GroupTierColor): CategorySpec => ({
  id: 'feathered-birds',
  explorerTitle: 'Feathered Birds',
  scientistTitle: 'Class Aves',
  explorerExplanation: 'Beaks, wings, and feathers — every one of these is a bird!',
  scientistExplanation: 'Avian vertebrates possessing feathers, beaks, and specialized flight or diving traits.',
  color,
  matches: (c) => c.group === 'Bird',
});

const catReptiles = (color: GroupTierColor): CategorySpec => ({
  id: 'scaly-reptiles',
  explorerTitle: 'Scaly Reptiles',
  scientistTitle: 'Class Reptilia',
  explorerExplanation: 'Cold-blooded creatures covered in tough scales or shells!',
  scientistExplanation: 'Ectothermic amniotes in class Reptilia with keratinized scales.',
  color,
  matches: (c) => c.group === 'Reptile',
});

const catAmphibians = (color: GroupTierColor): CategorySpec => ({
  id: 'awesome-amphibians',
  explorerTitle: 'Awesome Amphibians',
  scientistTitle: 'Class Amphibia',
  explorerExplanation: 'Smooth-skinned critters that love both water and land!',
  scientistExplanation: 'Permeable-skinned ectotherms in class Amphibia with aquatic/terrestrial life stages.',
  color,
  matches: (c) => c.group === 'Amphibian',
});

const catSeaCreatures = (color: GroupTierColor): CategorySpec => ({
  id: 'sea-creatures',
  explorerTitle: 'Sea Creatures',
  scientistTitle: 'Marine Fish & Invertebrates',
  explorerExplanation: 'Ocean swimmers with fins, gills, shells, or tentacles!',
  scientistExplanation: 'Non-mammalian aquatic fauna spanning bony/cartilaginous fishes and marine invertebrates.',
  color,
  matches: (c) => c.group === 'Sea Creature',
});

const catBugs = (color: GroupTierColor): CategorySpec => ({
  id: 'creepy-crawly-bugs',
  explorerTitle: 'Bugs & Insects',
  scientistTitle: 'Arthropoda & Insects',
  explorerExplanation: 'Tiny critters with shells and lots of legs or wings!',
  scientistExplanation: 'Exoskeletal arthropods utilizing camouflage, mimicry, or social defense.',
  color,
  matches: (c) => c.group === 'Bug',
});

const catTiny = (color: GroupTierColor): CategorySpec => ({
  id: 'tiny-critters',
  explorerTitle: 'Tiny Critters',
  scientistTitle: 'Micro-Scale Fauna (Tiny Tier)',
  explorerExplanation: 'Small enough to fit right in your hand!',
  scientistExplanation: 'Smallest body-size class exploiting microhabitats and rapid evasion.',
  color,
  matches: (c) => c.size === 'Tiny',
});

const catSmall = (color: GroupTierColor): CategorySpec => ({
  id: 'small-sidekicks',
  explorerTitle: 'Small Sidekicks',
  scientistTitle: 'Small-Tier Specialists',
  explorerExplanation: 'Pocket-sized to cat-sized critters on the move!',
  scientistExplanation: 'Small-bodied taxa balancing agile foraging with predator vigilance.',
  color,
  matches: (c) => c.size === 'Small',
});

const catMedium = (color: GroupTierColor): CategorySpec => ({
  id: 'medium-contenders',
  explorerTitle: 'Medium Contenders',
  scientistTitle: 'Medium Body-Size Tier',
  explorerExplanation: 'Not too tiny, not too giant — right in the middle!',
  scientistExplanation: 'Mid-sized vertebrates occupying versatile mesopredator and browser niches.',
  color,
  matches: (c) => c.size === 'Medium',
});

const catLarge = (color: GroupTierColor): CategorySpec => ({
  id: 'large-legends',
  explorerTitle: 'Large Legends',
  scientistTitle: 'Large-Scale Fauna',
  explorerExplanation: 'Big, powerful animals that stand out in the wild!',
  scientistExplanation: 'Large-bodied animals with high competitive dominance in resource contests.',
  color,
  matches: (c) => c.size === 'Large',
});

const catGiant = (color: GroupTierColor): CategorySpec => ({
  id: 'giant-titans',
  explorerTitle: 'Giant Titans',
  scientistTitle: 'Megafaunal Giants',
  explorerExplanation: 'The biggest heavyweights in the whole animal kingdom!',
  scientistExplanation: 'Megafaunal organisms whose massive size deters predation directly.',
  color,
  matches: (c) => c.size === 'Giant',
});

const catHighPower = (color: GroupTierColor): CategorySpec => ({
  id: 'apex-strikers',
  explorerTitle: 'Powerhouse Strikers (Power 7+)',
  scientistTitle: 'High-Power Predators & Heavyweights',
  explorerExplanation: 'Every critter here packs 7 or more Power in Squad Clash!',
  scientistExplanation: 'High-offense species (Power >= 7) dominating direct physical resource contests.',
  color,
  matches: (c) => c.stats.power >= 7,
});

const catHighShield = (color: GroupTierColor): CategorySpec => ({
  id: 'armor-shields',
  explorerTitle: 'Super Shielded (Shield 5+)',
  scientistTitle: 'Morphological & Behavioral Defenders',
  explorerExplanation: 'Built like tanks with 5 or more Shield in Squad Clash!',
  scientistExplanation: 'High-defense taxa (Shield >= 5) investing energy in armor, shells, or group vigilance.',
  color,
  matches: (c) => c.stats.shield >= 5,
});

const JUNIOR_TEMPLATES: PuzzleTemplate[] = [
  {
    id: 'jr-animal-groups-1',
    difficulty: 'junior',
    title: 'Fur, Feathers & Bugs',
    categories: [catMammals('yellow'), catBirds('green'), catBugs('blue')],
  },
  {
    id: 'jr-world-habitats-1',
    difficulty: 'junior',
    title: 'Jungle, Snow & Grasslands',
    categories: [catJungle('yellow'), catArctic('green'), catSavanna('blue')],
  },
  {
    id: 'jr-world-habitats-2',
    difficulty: 'junior',
    title: 'Forest, Desert & Ocean',
    categories: [catForest('yellow'), catDesert('green'), catOcean('blue')],
  },
  {
    id: 'jr-diets-trio',
    difficulty: 'junior',
    title: 'What’s for Lunch?',
    categories: [catHerbivores('yellow'), catCarnivores('green'), catOmnivores('blue')],
  },
  {
    id: 'jr-size-lineup',
    difficulty: 'junior',
    title: 'Tiny, Large & Giant',
    categories: [catTiny('yellow'), catLarge('green'), catGiant('blue')],
  },
  {
    id: 'jr-scales-sea-arctic',
    difficulty: 'junior',
    title: 'Arctic, Reptiles & Sea Life',
    categories: [catArctic('yellow'), catReptiles('green'), catSeaCreatures('blue')],
  },
  {
    id: 'jr-reptile-amphibian-bird',
    difficulty: 'junior',
    title: 'Scales, Frogs & Wings',
    categories: [catReptiles('yellow'), catAmphibians('green'), catBirds('blue')],
  },
  {
    id: 'jr-ocean-herbivore-copycat',
    difficulty: 'junior',
    title: 'Ocean, Plant Eaters & Copycats',
    categories: [catOcean('yellow'), catHerbivores('green'), catCopycats('blue')],
  },
  {
    id: 'jr-desert-reptile-warning',
    difficulty: 'junior',
    title: 'Sand, Scales & Bright Colors',
    categories: [catDesert('yellow'), catReptiles('green'), catWarningColors('blue')],
  },
  {
    id: 'jr-superpower-heroes',
    difficulty: 'junior',
    title: 'Animal Superpowers',
    categories: [catBuddyHelpers('yellow'), catTeamLookout('green'), catBigBluff('blue')],
  },
];

const MASTER_TEMPLATES: PuzzleTemplate[] = [
  {
    id: 'ms-aposematic-desert-klepto-giant',
    difficulty: 'master',
    title: 'Signals, Sand & Giants',
    categories: [
      catWarningColors('yellow'),
      catDesert('green'),
      catSneakyThieves('blue'),
      catGiant('purple'),
    ],
  },
  {
    id: 'ms-game-theory-strategies',
    difficulty: 'master',
    title: 'Game Theory Strategies',
    categories: [
      catTeamLookout('yellow'),
      catBuddyHelpers('green'),
      catBigBluff('blue'),
      catCopycats('purple'),
    ],
  },
  {
    id: 'ms-biome-matrix',
    difficulty: 'master',
    title: 'Global Biomes',
    categories: [
      catArctic('yellow'),
      catJungle('green'),
      catOcean('blue'),
      catSavanna('purple'),
    ],
  },
  {
    id: 'ms-taxonomic-classes',
    difficulty: 'master',
    title: 'Vertebrate Classes',
    categories: [
      catMammals('yellow'),
      catBirds('green'),
      catReptiles('blue'),
      catAmphibians('purple'),
    ],
  },
  {
    id: 'ms-aquatic-bugs-forest-omni',
    difficulty: 'master',
    title: 'Niches & Taxa',
    categories: [
      catSeaCreatures('yellow'),
      catBugs('green'),
      catForest('blue'),
      catOmnivores('purple'),
    ],
  },
  {
    id: 'ms-combat-and-ecology',
    difficulty: 'master',
    title: 'Power, Armor & Mimicry',
    categories: [
      catHighShield('yellow'),
      catHighPower('green'),
      catCopycats('blue'),
      catHerbivores('purple'),
    ],
  },
  {
    id: 'ms-size-spectrum',
    difficulty: 'master',
    title: 'Body-Size Tiers',
    categories: [
      catTiny('yellow'),
      catSmall('green'),
      catMedium('blue'),
      catLarge('purple'),
    ],
  },
  {
    id: 'ms-desert-mutualism-mimic-birds',
    difficulty: 'master',
    title: 'Adaptation Mosaic',
    categories: [
      catDesert('yellow'),
      catBuddyHelpers('green'),
      catCopycats('blue'),
      catBirds('purple'),
    ],
  },
  {
    id: 'ms-bluff-sentinel-jungle-herb',
    difficulty: 'master',
    title: 'Signaling & Canopy',
    categories: [
      catBigBluff('yellow'),
      catTeamLookout('green'),
      catJungle('blue'),
      catHerbivores('purple'),
    ],
  },
  {
    id: 'ms-klepto-warning-arctic-reptile',
    difficulty: 'master',
    title: 'Extreme Specialists',
    categories: [
      catSneakyThieves('yellow'),
      catWarningColors('green'),
      catArctic('blue'),
      catReptiles('purple'),
    ],
  },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function selectDiverseSubset(
  candidates: Creature[],
  count: number,
  seed: number
): Creature[] {
  const shuffled = deterministicShuffle(candidates, seed);
  const picked: Creature[] = [];
  const seenGroups = new Set<CreatureGroup>();
  const seenHabitats = new Set<CreatureHabitat>();

  // First pass: pick creatures that maximize group/habitat diversity to avoid red-herring overlaps
  for (const c of shuffled) {
    if (picked.length >= count) break;
    if (!seenGroups.has(c.group) && !seenHabitats.has(c.habitat)) {
      picked.push(c);
      seenGroups.add(c.group);
      seenHabitats.add(c.habitat);
    }
  }

  // Second pass: relax habitat constraint
  for (const c of shuffled) {
    if (picked.length >= count) break;
    if (picked.includes(c)) continue;
    if (!seenGroups.has(c.group)) {
      picked.push(c);
      seenGroups.add(c.group);
    }
  }

  // Final pass: fill remaining slots
  for (const c of shuffled) {
    if (picked.length >= count) break;
    if (!picked.includes(c)) {
      picked.push(c);
    }
  }

  return picked;
}

function buildPuzzleFromTemplate(
  template: PuzzleTemplate,
  creatures: Creature[],
  seed: number
): CreatureGroupsPuzzle | null {
  const groupCount: 3 | 4 = template.difficulty === 'junior' ? 3 : 4;
  const maxMistakes: 5 | 4 = template.difficulty === 'junior' ? 5 : 4;
  const specs = template.categories;

  if (specs.length !== groupCount) return null;

  // Compute strictly exclusive candidates per category so no creature matches > 1 category
  const exclusivePools: Creature[][] = specs.map((spec, idx) =>
    creatures.filter(
      (c) =>
        spec.matches(c) &&
        specs.every((other, j) => (j === idx ? true : !other.matches(c)))
    )
  );

  if (exclusivePools.some((pool) => pool.length < groupCount)) {
    return null;
  }

  const usedIds = new Set<string>();
  const categories: CreatureGroupCategory[] = [];
  const allTiles: Creature[] = [];

  for (let i = 0; i < specs.length; i++) {
    const available = exclusivePools[i].filter((c) => !usedIds.has(c.id));
    if (available.length < groupCount) return null;

    const chosen = selectDiverseSubset(available, groupCount, seed + i * 97);
    if (chosen.length < groupCount) return null;

    chosen.forEach((c) => usedIds.add(c.id));
    allTiles.push(...chosen);
    categories.push({
      id: specs[i].id,
      explorerTitle: specs[i].explorerTitle,
      scientistTitle: specs[i].scientistTitle,
      explorerExplanation: specs[i].explorerExplanation,
      scientistExplanation: specs[i].scientistExplanation,
      color: specs[i].color,
      creatureIds: chosen.map((c) => c.id),
    });
  }

  const tiles = deterministicShuffle(allTiles, seed + 503);

  return {
    id: template.id,
    difficulty: template.difficulty,
    title: template.title,
    gridSize: groupCount,
    groupCount,
    maxMistakes,
    categories,
    tiles,
  };
}

export function validatePuzzleDisjointness(
  puzzle: CreatureGroupsPuzzle,
  creatures: Creature[] = getAllCreatures()
): boolean {
  const allTemplates = [...JUNIOR_TEMPLATES, ...MASTER_TEMPLATES];
  const template = allTemplates.find((t) => t.id === puzzle.id);
  const byId = new Map(creatures.map((c) => [c.id, c]));

  const seenIds = new Set<string>();
  for (const cat of puzzle.categories) {
    if (cat.creatureIds.length !== puzzle.groupCount) return false;
    for (const id of cat.creatureIds) {
      if (seenIds.has(id)) return false;
      seenIds.add(id);
    }
  }

  if (seenIds.size !== puzzle.groupCount * puzzle.groupCount) return false;
  if (puzzle.tiles.length !== seenIds.size) return false;

  if (template) {
    for (let i = 0; i < puzzle.categories.length; i++) {
      const cat = puzzle.categories[i];
      const spec = template.categories[i];
      if (!spec) return false;
      for (const id of cat.creatureIds) {
        const creature = byId.get(id) ?? puzzle.tiles.find((t) => t.id === id);
        if (!creature) return false;
        if (!spec.matches(creature)) return false;
        for (let j = 0; j < template.categories.length; j++) {
          if (j !== i && template.categories[j].matches(creature)) {
            return false;
          }
        }
      }
    }
  }

  return true;
}

export function getAvailableCreatureGroupPuzzles(
  difficulty: PuzzleDifficulty,
  creatures: Creature[] = getAllCreatures()
): CreatureGroupsPuzzle[] {
  const templates =
    difficulty === 'junior' ? JUNIOR_TEMPLATES : MASTER_TEMPLATES;
  const puzzles: CreatureGroupsPuzzle[] = [];

  templates.forEach((template, idx) => {
    const built = buildPuzzleFromTemplate(template, creatures, 1001 + idx * 37);
    if (built) {
      puzzles.push(built);
    }
  });

  return puzzles;
}

export function generateCreatureGroupsPuzzle(
  difficulty: PuzzleDifficulty,
  puzzleIndex = 0,
  creatures: Creature[] = getAllCreatures()
): CreatureGroupsPuzzle {
  const available = getAvailableCreatureGroupPuzzles(difficulty, creatures);
  if (available.length === 0) {
    throw new Error(
      `Not enough creatures (${creatures.length}) to generate a ${difficulty} Creature Groups puzzle.`
    );
  }
  const safeIndex = ((puzzleIndex % available.length) + available.length) % available.length;
  return available[safeIndex];
}

export function evaluateGroupGuess(
  puzzle: CreatureGroupsPuzzle,
  selectedIds: string[],
  solvedCategoryIds: string[]
): GroupGuessEvaluation {
  const requiredCount = puzzle.groupCount;
  const uniqueSelected = Array.from(new Set(selectedIds));

  if (uniqueSelected.length !== requiredCount) {
    return {
      status: 'invalid',
      message: `Pick ${requiredCount} critters first!`,
      scientistMessage: `Select exactly ${requiredCount} distinct specimens before submitting.`,
    };
  }

  const solvedSet = new Set(solvedCategoryIds);
  const unsolvedCategories = puzzle.categories.filter((c) => !solvedSet.has(c.id));

  let oneAway = false;

  for (const category of unsolvedCategories) {
    const categorySet = new Set(category.creatureIds);
    let matches = 0;
    for (const id of uniqueSelected) {
      if (categorySet.has(id)) matches++;
    }

    if (matches === requiredCount) {
      return {
        status: 'correct',
        matchedCategory: category,
        message: `Awesome! You found "${category.explorerTitle}"!`,
        scientistMessage: `Category verified: ${category.scientistTitle}.`,
      };
    }

    if (matches === requiredCount - 1) {
      oneAway = true;
    }
  }

  if (oneAway) {
    return {
      status: 'one-away',
      message: 'One away! So close — swap just 1 critter!',
      scientistMessage: 'One away: 1 specimen differs from a valid taxonomic/ecological group.',
    };
  }

  return {
    status: 'incorrect',
    message: 'Not a match yet — look for another clue!',
    scientistMessage: 'No shared category across selected specimens.',
  };
}
