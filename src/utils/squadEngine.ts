import { Creature, SuperpowerBadge } from '../types/critter';

export const MAX_SQUAD_ENERGY = 10;
export const MAX_SQUAD_SIZE = 3;
export const BASE_UNIT_HP = 5;

export interface SuperpowerMeta {
  badge: SuperpowerBadge;
  emoji: string;
  kidTitle: string;
  kidRule: string;
  scientistTitle: string;
  scientistRule: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const SUPERPOWER_INFO: Record<SuperpowerBadge, SuperpowerMeta> = {
  Copycat: {
    badge: 'Copycat',
    emoji: '🪞',
    kidTitle: 'Copycat',
    kidRule:
      'Copies the bigger Power or Shield boost from the teammate right in front of it!',
    scientistTitle: 'Batesian / Müllerian Mimicry',
    scientistRule:
      'Duplicates the larger of the shield or power bonus from the adjacent lead ally (or mimics half of its strongest base stat if unbuffed).',
    accentBg: 'bg-fuchsia-100',
    accentText: 'text-fuchsia-800',
    accentBorder: 'border-fuchsia-300',
  },
  'Buddy Helper': {
    badge: 'Buddy Helper',
    emoji: '🤝',
    kidTitle: 'Buddy Helper',
    kidRule:
      'Gives +2 Power and +2 Shield to neighbors from a DIFFERENT animal group!',
    scientistTitle: 'Cross-Species Mutualism',
    scientistRule:
      'Reciprocal symbiosis grants +2 Power and +2 Shield (and up to +2 HP heal) to adjacent teammates belonging to a different taxonomic group.',
    accentBg: 'bg-emerald-100',
    accentText: 'text-emerald-800',
    accentBorder: 'border-emerald-300',
  },
  'Team Lookout': {
    badge: 'Team Lookout',
    emoji: '👀',
    kidTitle: 'Team Lookout',
    kidRule:
      'Gives +2 Shield to the whole squad — and +4 Shield in Ambush rounds!',
    scientistTitle: 'Kin Selection · Sentinel Alert',
    scientistRule:
      'Vigilant sentinel behavior grants +2 Shield to all squad allies (+4 Shield during Ambush rounds) at the start of combat.',
    accentBg: 'bg-sky-100',
    accentText: 'text-sky-800',
    accentBorder: 'border-sky-300',
  },
  'Big Bluff': {
    badge: 'Big Bluff',
    emoji: '🦚',
    kidTitle: 'Big Bluff',
    kidRule:
      'Scares stronger enemy leaders! Cuts opposing lead Power by -3 if they are stronger.',
    scientistTitle: 'Hawk-Dove Threat Signaling',
    scientistRule:
      'Exaggerated threat display lowers the opposing lead unit’s Power by 3 (minimum 1) when enemy Power exceeds the bluffer’s Power.',
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-300',
  },
  'Warning Colors': {
    badge: 'Warning Colors',
    emoji: '⚡',
    kidTitle: 'Warning Colors',
    kidRule:
      'Zaps hungry Carnivore attackers back for +2 counter-damage!',
    scientistTitle: 'Aposematism · Honest Deterrent',
    scientistRule:
      'Conspicuous warning coloration inflicts +2 counter-damage whenever attacked by a Carnivore.',
    accentBg: 'bg-rose-100',
    accentText: 'text-rose-800',
    accentBorder: 'border-rose-300',
  },
  'Sneaky Thief': {
    badge: 'Sneaky Thief',
    emoji: '🏴‍☠️',
    kidTitle: 'Sneaky Thief',
    kidRule:
      'Steals up to 2 Shield right off the enemy team before fighting starts!',
    scientistTitle: 'Kleptoparasitism · Producer-Scrounger',
    scientistRule:
      'Foraging piracy transfers up to 2 Shield from the opposing squad to the thief at the start of the battle.',
    accentBg: 'bg-violet-100',
    accentText: 'text-violet-800',
    accentBorder: 'border-violet-300',
  },
};

export interface SquadValidationResult {
  valid: boolean;
  totalEnergy: number;
  remainingEnergy: number;
  error?: string;
}

export interface BattleUnitSnapshot {
  uid: string;
  side: 'ally' | 'enemy';
  slot: number;
  creature: Creature;
  basePower: number;
  baseShield: number;
  power: number;
  shield: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  powerBoost: number;
  shieldBoost: number;
}

export type BattleStepKind = 'synergy' | 'clash' | 'counter' | 'result';

export interface SquadBattleStep {
  stepNumber: number;
  kind: BattleStepKind;
  actorUid?: string;
  targetUid?: string;
  badge?: SuperpowerBadge;
  kidCallout: string;
  scientistLabel: string;
  allies: BattleUnitSnapshot[];
  enemies: BattleUnitSnapshot[];
}

export type RoundOutcome = 'win' | 'loss' | 'draw';

export interface OpponentRound {
  roundNumber: number;
  roundId: string;
  roundName: string;
  emoji: string;
  isAmbush: boolean;
  traitKid: string;
  traitScientist: string;
  squad: Creature[];
}

export interface SquadRoundLog {
  roundNumber: number;
  roundId: string;
  roundName: string;
  emoji: string;
  isAmbush: boolean;
  traitKid: string;
  traitScientist: string;
  outcome: RoundOutcome;
  steps: SquadBattleStep[];
  initialAllies: BattleUnitSnapshot[];
  initialEnemies: BattleUnitSnapshot[];
  finalAllies: BattleUnitSnapshot[];
  finalEnemies: BattleUnitSnapshot[];
}

export interface SquadRunResult {
  valid: boolean;
  validationError?: string;
  totalEnergy: number;
  rounds: SquadRoundLog[];
  wins: number;
  losses: number;
  draws: number;
  overallVictory: boolean;
  champion: boolean;
}

export interface SynergyPreviewItem {
  slot: number;
  creatureName: string;
  badge: SuperpowerBadge;
  kidSummary: string;
  scientistSummary: string;
  active: boolean;
}

export function getSquadEnergy(squad: readonly Creature[]): number {
  return squad.reduce((sum, creature) => sum + creature.stats.energyCost, 0);
}

export function validateSquad(squad: readonly Creature[]): SquadValidationResult {
  const totalEnergy = getSquadEnergy(squad);
  const remainingEnergy = MAX_SQUAD_ENERGY - totalEnergy;

  if (squad.length === 0) {
    return {
      valid: false,
      totalEnergy,
      remainingEnergy,
      error: 'Pick at least 1 critter to build your squad!',
    };
  }

  if (squad.length > MAX_SQUAD_SIZE) {
    return {
      valid: false,
      totalEnergy,
      remainingEnergy,
      error: `Squads can hold up to ${MAX_SQUAD_SIZE} critters.`,
    };
  }

  if (totalEnergy > MAX_SQUAD_ENERGY) {
    return {
      valid: false,
      totalEnergy,
      remainingEnergy,
      error: `Energy used (${totalEnergy}) goes over the ${MAX_SQUAD_ENERGY}-Energy budget!`,
    };
  }

  return {
    valid: true,
    totalEnergy,
    remainingEnergy,
  };
}

export function canAddCreatureToSquad(
  squad: readonly Creature[],
  candidate: Creature
): { allowed: boolean; reason?: string } {
  if (squad.length >= MAX_SQUAD_SIZE) {
    return { allowed: false, reason: 'Squad is full (3/3 critters).' };
  }
  if (squad.some((c) => c.id === candidate.id)) {
    return { allowed: false, reason: 'Already in your squad!' };
  }
  const nextEnergy = getSquadEnergy(squad) + candidate.stats.energyCost;
  if (nextEnergy > MAX_SQUAD_ENERGY) {
    return {
      allowed: false,
      reason: `Needs ${candidate.stats.energyCost} Energy (${MAX_SQUAD_ENERGY - getSquadEnergy(squad)} left).`,
    };
  }
  return { allowed: true };
}

export function reorderSquad(
  squad: readonly Creature[],
  fromIndex: number,
  toIndex: number
): Creature[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= squad.length ||
    toIndex >= squad.length ||
    fromIndex === toIndex
  ) {
    return [...squad];
  }
  const next = [...squad];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function previewSquadSynergies(squad: readonly Creature[]): SynergyPreviewItem[] {
  return squad.map((creature, idx) => {
    const badge = creature.superpowerBadge;
    if (badge === 'Team Lookout') {
      return {
        slot: idx,
        creatureName: creature.commonName,
        badge,
        active: true,
        kidSummary: `Gives all ${squad.length} allies +2 Shield (+4 in Ambush!).`,
        scientistSummary: `Kin Selection: +2 Shield squad-wide (+4 vs Ambush).`,
      };
    }

    if (badge === 'Buddy Helper') {
      const neighbors = [squad[idx - 1], squad[idx + 1]].filter(
        (n): n is Creature => Boolean(n && n.group !== creature.group)
      );
      if (neighbors.length === 0) {
        return {
          slot: idx,
          creatureName: creature.commonName,
          badge,
          active: false,
          kidSummary:
            squad.length === 1
              ? 'Add a teammate from a different group next to it!'
              : `Needs a neighbor from a group other than ${creature.group}.`,
          scientistSummary:
            'Mutualism inactive: no adjacent heterospecific teammate.',
        };
      }
      const names = neighbors.map((n) => n.commonName).join(' & ');
      return {
        slot: idx,
        creatureName: creature.commonName,
        badge,
        active: true,
        kidSummary: `Boosts ${names} (+2 Power / +2 Shield)!`,
        scientistSummary: `Mutualism active: +2 Power / +2 Shield to ${names}.`,
      };
    }

    if (badge === 'Copycat') {
      if (idx === 0) {
        return {
          slot: idx,
          creatureName: creature.commonName,
          badge,
          active: false,
          kidSummary: 'Move behind Slot 1 or 2 to copy a teammate!',
          scientistSummary: 'Mimicry inactive in Slot 1 (requires front ally).',
        };
      }
      const front = squad[idx - 1];
      return {
        slot: idx,
        creatureName: creature.commonName,
        badge,
        active: true,
        kidSummary: `Copies ${front.commonName}'s best boost!`,
        scientistSummary: `Mimicry copies ${front.commonName}'s stronger buff.`,
      };
    }

    if (badge === 'Big Bluff') {
      return {
        slot: idx,
        creatureName: creature.commonName,
        badge,
        active: true,
        kidSummary: `Scares foes with Power > ${creature.stats.power} (-3 Power).`,
        scientistSummary: `Hawk-Dove Bluff: -3 Power if enemy lead > ${creature.stats.power}.`,
      };
    }

    if (badge === 'Warning Colors') {
      return {
        slot: idx,
        creatureName: creature.commonName,
        badge,
        active: true,
        kidSummary: 'Deals +2 counter-damage to Carnivore attackers.',
        scientistSummary: 'Aposematism: +2 counter-damage vs Carnivores.',
      };
    }

    return {
      slot: idx,
      creatureName: creature.commonName,
      badge,
      active: true,
      kidSummary: 'Steals 2 Shield from enemies at battle start.',
      scientistSummary: 'Kleptoparasitism: steals 2 Shield at round start.',
    };
  });
}

const OPPONENT_ROUNDS: OpponentRound[] = [
  {
    roundNumber: 1,
    roundId: 'round-1-rookie-mob',
    roundName: 'Round 1 · Rookie Mob',
    emoji: '🌱',
    isAmbush: false,
    traitKid: 'Warm-up critters! Low shields and friendly practice bites.',
    traitScientist: 'Baseline Control Squad · Low Defense & Entry Signals',
    squad: [
      {
        id: 'opp-rookie-hopper',
        commonName: 'Meadow Hopper',
        emoji: '🦗',
        group: 'Bug',
        habitat: 'Forest',
        diet: 'Herbivore',
        size: 'Tiny',
        superpowerBadge: 'Copycat',
        funFact: 'Meadow hoppers practice springing away from shadows in tall grass.',
        stats: { energyCost: 1, power: 2, shield: 1 },
        scientist: {
          scientificName: 'Chorthippus parallelus',
          taxonomicOrderAndFamily: 'Orthoptera · Acrididae',
          gameTheoryConcept: 'Baseline Prey Vigilance',
          evolutionaryExplanation:
            'Small herbivores rely on rapid escape jumps rather than heavy armor. Low energy investment keeps foraging efficient.',
        },
      },
      {
        id: 'opp-rookie-turtle',
        commonName: 'Pebble Terrapin',
        emoji: '🐢',
        group: 'Reptile',
        habitat: 'Forest',
        diet: 'Herbivore',
        size: 'Small',
        superpowerBadge: 'Team Lookout',
        funFact: 'Young pond turtles sunbathe together on logs and splash in at the first ripple.',
        stats: { energyCost: 2, power: 2, shield: 2 },
        scientist: {
          scientificName: 'Malaclemys terrapin',
          taxonomicOrderAndFamily: 'Testudines · Emydidae',
          gameTheoryConcept: 'Group Sentinel Vigilance',
          evolutionaryExplanation:
            'Basking in small groups lets individuals share predator scanning duties. One splash triggers a rapid group retreat.',
        },
      },
    ],
  },
  {
    roundNumber: 2,
    roundId: 'round-2-savanna-ambush',
    roundName: 'Round 2 · Savanna Ambush',
    emoji: '🌾',
    isAmbush: true,
    traitKid: 'AMBUSH ROUND! Sneaky hunters leap from tall grass — Team Lookout gets +2 EXTRA Shield!',
    traitScientist: 'Ambush Predation · Triggers +2 Bonus Kin-Selection Shield',
    squad: [
      {
        id: 'opp-ambush-stalker',
        commonName: 'Savanna Caracal',
        emoji: '🐆',
        group: 'Mammal',
        habitat: 'Savanna',
        diet: 'Carnivore',
        size: 'Medium',
        superpowerBadge: 'Big Bluff',
        funFact: 'Caracals flatten their tufted ears and hiss loudly to scare rivals away from a meal.',
        stats: { energyCost: 3, power: 6, shield: 1 },
        scientist: {
          scientificName: 'Caracal caracal',
          taxonomicOrderAndFamily: 'Carnivora · Felidae',
          gameTheoryConcept: 'Ambush Stalking & Threat Signaling',
          evolutionaryExplanation:
            'High-power ambush felids use sudden bursts plus facial threat displays to avoid costly prolonged fights. Smaller prey benefit enormously from early sentinel detection.',
        },
      },
      {
        id: 'opp-ambush-adder',
        commonName: 'Puff Adder',
        emoji: '🐍',
        group: 'Reptile',
        habitat: 'Savanna',
        diet: 'Carnivore',
        size: 'Small',
        superpowerBadge: 'Warning Colors',
        funFact: 'It puffs up and hisses like a leaky tire to warn big animals not to step on it.',
        stats: { energyCost: 3, power: 3, shield: 2 },
        scientist: {
          scientificName: 'Bitis arietans',
          taxonomicOrderAndFamily: 'Squamata · Viperidae',
          gameTheoryConcept: 'Acoustic & Pattern Aposematism',
          evolutionaryExplanation:
            'Puff adders combine ambush camouflage with unmistakable warning hisses when approached. Honest venom deterrence reduces trampling by large mammals.',
        },
      },
      {
        id: 'opp-ambush-jackal',
        commonName: 'Black-Backed Jackal',
        emoji: '🦊',
        group: 'Mammal',
        habitat: 'Savanna',
        diet: 'Omnivore',
        size: 'Medium',
        superpowerBadge: 'Sneaky Thief',
        funFact: 'Clever jackals dart in to snatch leftovers right under bigger predators’ noses!',
        stats: { energyCost: 2, power: 2, shield: 2 },
        scientist: {
          scientificName: 'Lupulella mesomelas',
          taxonomicOrderAndFamily: 'Carnivora · Canidae',
          gameTheoryConcept: 'Kleptoparasitic Scavenging',
          evolutionaryExplanation:
            'Opportunistic jackals exploit producer-scrounger equilibria by pilfering scraps from larger hunters. Quick agility lowers the risk of retaliation.',
        },
      },
    ],
  },
  {
    roundNumber: 3,
    roundId: 'round-3-reef-alliance',
    roundName: 'Round 3 · Reef Alliance',
    emoji: '🪸',
    isAmbush: false,
    traitKid: 'Ocean partners team up! Different reef species boost each other with big Shields!',
    traitScientist: 'Cross-Species Reef Mutualism · Layered Shield Synergy',
    squad: [
      {
        id: 'opp-reef-moray',
        commonName: 'Snowflake Moray',
        emoji: '🐍',
        group: 'Sea Creature',
        habitat: 'Ocean',
        diet: 'Carnivore',
        size: 'Medium',
        superpowerBadge: 'Warning Colors',
        funFact: 'Its bold spotted pattern warns reef bullies that its jaws pack a surprise!',
        stats: { energyCost: 3, power: 4, shield: 2 },
        scientist: {
          scientificName: 'Echidna nebulosa',
          taxonomicOrderAndFamily: 'Anguilliformes · Muraenidae',
          gameTheoryConcept: 'Defensive Aposematic Patterning',
          evolutionaryExplanation:
            'High-contrast bands advertise formidable biting defenses within coral crevices. Predators quickly learn to avoid probing occupied burrows.',
        },
      },
      {
        id: 'opp-reef-shrimp',
        commonName: 'Coral Cleaner Shrimp',
        emoji: '🦐',
        group: 'Bug',
        habitat: 'Ocean',
        diet: 'Omnivore',
        size: 'Tiny',
        superpowerBadge: 'Buddy Helper',
        funFact: 'Cleaner shrimp wave their white antennae like a welcome sign to give reef fish a checkup!',
        stats: { energyCost: 2, power: 2, shield: 3 },
        scientist: {
          scientificName: 'Lysmata amboinensis',
          taxonomicOrderAndFamily: 'Decapoda · Lysmatidae',
          gameTheoryConcept: 'Interspecific Cleaning Mutualism',
          evolutionaryExplanation:
            'Cleaner shrimp trade parasite removal for food and predator-free shelter beside larger reef partners. Repeated station visits stabilize honest cooperation.',
        },
      },
      {
        id: 'opp-reef-octopus',
        commonName: 'Mimic Octopus',
        emoji: '🐙',
        group: 'Sea Creature',
        habitat: 'Ocean',
        diet: 'Carnivore',
        size: 'Small',
        superpowerBadge: 'Copycat',
        funFact: 'This master of disguise reshapes its arms to look like sea snakes, flatfish, or lionfish!',
        stats: { energyCost: 3, power: 3, shield: 2 },
        scientist: {
          scientificName: 'Thaumoctopus mimicus',
          taxonomicOrderAndFamily: 'Octopoda · Octopodidae',
          gameTheoryConcept: 'Dynamic Batesian Mimicry',
          evolutionaryExplanation:
            'By copying the silhouettes and warning colors of toxic neighbors, the mimic octopus exploits learned predator avoidance across multiple models.',
        },
      },
    ],
  },
  {
    roundNumber: 4,
    roundId: 'round-4-apex-showdown',
    roundName: 'Round 4 · Apex Showdown',
    emoji: '👑',
    isAmbush: false,
    traitKid: 'FINAL BOSS SQUAD! Heavy hitters with tricky bluffs, steals, and toxic armor!',
    traitScientist: 'Apex Trophic Equilibrium · Multi-Strategy Boss Squad',
    squad: [
      {
        id: 'opp-apex-lion',
        commonName: 'Savanna Lion',
        emoji: '🦁',
        group: 'Mammal',
        habitat: 'Savanna',
        diet: 'Carnivore',
        size: 'Large',
        superpowerBadge: 'Big Bluff',
        funFact: 'A lion’s mighty roar can travel five miles to warn challengers to stay back!',
        stats: { energyCost: 5, power: 6, shield: 2 },
        scientist: {
          scientificName: 'Panthera leo',
          taxonomicOrderAndFamily: 'Carnivora · Felidae',
          gameTheoryConcept: 'Costly Territorial Signaling',
          evolutionaryExplanation:
            'Roaring and mane displays communicate fighting capacity before physical contact. Opponents assess asymmetry in resource-holding potential and often retreat.',
        },
      },
      {
        id: 'opp-apex-skua',
        commonName: 'Great Skua',
        emoji: '🦅',
        group: 'Bird',
        habitat: 'Arctic',
        diet: 'Carnivore',
        size: 'Medium',
        superpowerBadge: 'Sneaky Thief',
        funFact: 'Known as the pirate of the icy seas, it chases puffins until they drop their fish!',
        stats: { energyCost: 4, power: 5, shield: 2 },
        scientist: {
          scientificName: 'Stercorarius skua',
          taxonomicOrderAndFamily: 'Charadriiformes · Stercorariidae',
          gameTheoryConcept: 'Aerial Kleptoparasitism',
          evolutionaryExplanation:
            'Skuas specialize in harassing diving seabirds to seize captured prey mid-flight. High pursuit speed tips the producer-scrounger payoff in their favor.',
        },
      },
      {
        id: 'opp-apex-gila',
        commonName: 'Gila Monster',
        emoji: '🦎',
        group: 'Reptile',
        habitat: 'Desert',
        diet: 'Carnivore',
        size: 'Small',
        superpowerBadge: 'Warning Colors',
        funFact: 'Its bright black-and-orange beaded skin warns coyotes that it carries a venomous bite!',
        stats: { energyCost: 4, power: 4, shield: 3 },
        scientist: {
          scientificName: 'Heloderma suspectum',
          taxonomicOrderAndFamily: 'Squamata · Helodermatidae',
          gameTheoryConcept: 'Armored Aposematism',
          evolutionaryExplanation:
            'Osteoderm scales paired with vivid orange warning bands deter desert carnivores at close range. Venomous defense lowers the probability of lethal predation.',
        },
      },
    ],
  },
];

export function getOpponentRounds(): OpponentRound[] {
  return OPPONENT_ROUNDS;
}

interface MutableUnit extends BattleUnitSnapshot {}

function makeUnit(
  creature: Creature,
  side: 'ally' | 'enemy',
  slot: number
): MutableUnit {
  return {
    uid: `${side}-${slot}`,
    side,
    slot,
    creature,
    basePower: creature.stats.power,
    baseShield: creature.stats.shield,
    power: creature.stats.power,
    shield: creature.stats.shield,
    hp: BASE_UNIT_HP,
    maxHp: BASE_UNIT_HP,
    alive: true,
    powerBoost: 0,
    shieldBoost: 0,
  };
}

function snapshotUnits(units: readonly MutableUnit[]): BattleUnitSnapshot[] {
  return units.map((u) => ({ ...u }));
}

function applyDamage(target: MutableUnit, amount: number): { shieldLost: number; hpLost: number } {
  const safeAmount = Math.max(0, amount);
  const shieldLost = Math.min(target.shield, safeAmount);
  target.shield -= shieldLost;
  const leftover = safeAmount - shieldLost;
  const hpLost = Math.min(target.hp, leftover);
  target.hp -= hpLost;
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
  }
  return { shieldLost, hpLost };
}

export function simulateRound(
  squad: readonly Creature[],
  round: OpponentRound
): SquadRoundLog {
  const allies: MutableUnit[] = squad.map((c, idx) => makeUnit(c, 'ally', idx));
  const enemies: MutableUnit[] = round.squad.map((c, idx) => makeUnit(c, 'enemy', idx));

  const initialAllies = snapshotUnits(allies);
  const initialEnemies = snapshotUnits(enemies);
  const steps: SquadBattleStep[] = [];

  const pushStep = (
    partial: Omit<SquadBattleStep, 'stepNumber' | 'allies' | 'enemies'>
  ) => {
    steps.push({
      ...partial,
      stepNumber: steps.length + 1,
      allies: snapshotUnits(allies),
      enemies: snapshotUnits(enemies),
    });
  };

  // 1. Team Lookout (Kin Selection)
  const triggerTeamLookout = (units: MutableUnit[]) => {
    for (const unit of units) {
      if (unit.creature.superpowerBadge !== 'Team Lookout') continue;
      const bonus = round.isAmbush ? 4 : 2;
      for (const mate of units) {
        mate.shield += bonus;
        mate.shieldBoost += bonus;
      }
      const sideLabel = unit.side === 'ally' ? 'squad' : 'enemy squad';
      pushStep({
        kind: 'synergy',
        actorUid: unit.uid,
        badge: 'Team Lookout',
        kidCallout: round.isAmbush
          ? `${unit.creature.commonName} spotted the ambush! +${bonus} Shield to the whole ${sideLabel}!`
          : `${unit.creature.commonName} spotted danger! +${bonus} Shield to the whole ${sideLabel}!`,
        scientistLabel: round.isAmbush
          ? `Kin Selection · Anti-Ambush Sentinel Alert (+${bonus} Shield)`
          : `Kin Selection · Sentinel Alert (+${bonus} Shield)`,
      });
    }
  };
  triggerTeamLookout(allies);
  triggerTeamLookout(enemies);

  // 2. Buddy Helper (Mutualism)
  const triggerBuddyHelper = (units: MutableUnit[]) => {
    for (let i = 0; i < units.length; i += 1) {
      const unit = units[i];
      if (unit.creature.superpowerBadge !== 'Buddy Helper') continue;
      const adjacent = [units[i - 1], units[i + 1]].filter(
        (mate): mate is MutableUnit =>
          Boolean(mate && mate.creature.group !== unit.creature.group)
      );
      if (adjacent.length === 0) continue;

      for (const mate of adjacent) {
        mate.power += 2;
        mate.powerBoost += 2;
        mate.shield += 2;
        mate.shieldBoost += 2;
        mate.hp = Math.min(mate.maxHp, mate.hp + 2);
      }

      const targetNames = adjacent.map((m) => m.creature.commonName).join(' & ');
      pushStep({
        kind: 'synergy',
        actorUid: unit.uid,
        targetUid: adjacent[0].uid,
        badge: 'Buddy Helper',
        kidCallout: `${unit.creature.commonName} teamed up with ${targetNames}! +2 Power & +2 Shield!`,
        scientistLabel: `Mutualism · Cross-Group Boost (${unit.creature.group} → ${adjacent.map((m) => m.creature.group).join('/')})`,
      });
    }
  };
  triggerBuddyHelper(allies);
  triggerBuddyHelper(enemies);

  // 3. Copycat (Mimicry) - front to back
  const triggerCopycat = (units: MutableUnit[]) => {
    for (let i = 0; i < units.length; i += 1) {
      const unit = units[i];
      if (unit.creature.superpowerBadge !== 'Copycat') continue;
      if (i === 0) {
        if (unit.side === 'ally') {
          pushStep({
            kind: 'synergy',
            actorUid: unit.uid,
            badge: 'Copycat',
            kidCallout: `${unit.creature.commonName} is in Slot 1 — move it behind a teammate to copy a boost!`,
            scientistLabel: 'Mimicry · No Front Model in Slot 1',
          });
        }
        continue;
      }

      const front = units[i - 1];
      const frontPowerBoost = front.powerBoost;
      const frontShieldBoost = front.shieldBoost;

      if (frontShieldBoost > 0 || frontPowerBoost > 0) {
        if (frontShieldBoost >= frontPowerBoost) {
          unit.shield += frontShieldBoost;
          unit.shieldBoost += frontShieldBoost;
          pushStep({
            kind: 'synergy',
            actorUid: unit.uid,
            targetUid: front.uid,
            badge: 'Copycat',
            kidCallout: `${unit.creature.commonName} copied ${front.creature.commonName}'s +${frontShieldBoost} Shield boost!`,
            scientistLabel: `Mimicry · Copied Front Ally's +${frontShieldBoost} Shield Boost`,
          });
        } else {
          unit.power += frontPowerBoost;
          unit.powerBoost += frontPowerBoost;
          pushStep({
            kind: 'synergy',
            actorUid: unit.uid,
            targetUid: front.uid,
            badge: 'Copycat',
            kidCallout: `${unit.creature.commonName} copied ${front.creature.commonName}'s +${frontPowerBoost} Power boost!`,
            scientistLabel: `Mimicry · Copied Front Ally's +${frontPowerBoost} Power Boost`,
          });
        }
      } else if (front.baseShield > front.basePower) {
        const mimicShield = Math.max(1, Math.floor(front.baseShield / 2));
        unit.shield += mimicShield;
        unit.shieldBoost += mimicShield;
        pushStep({
          kind: 'synergy',
          actorUid: unit.uid,
          targetUid: front.uid,
          badge: 'Copycat',
          kidCallout: `${unit.creature.commonName} copied ${front.creature.commonName}'s armor for +${mimicShield} Shield!`,
          scientistLabel: `Batesian Mimicry · Modeled Front Ally Defense (+${mimicShield} Shield)`,
        });
      } else {
        const mimicPower = Math.max(1, Math.floor(front.basePower / 2));
        unit.power += mimicPower;
        unit.powerBoost += mimicPower;
        pushStep({
          kind: 'synergy',
          actorUid: unit.uid,
          targetUid: front.uid,
          badge: 'Copycat',
          kidCallout: `${unit.creature.commonName} copied ${front.creature.commonName}'s strength for +${mimicPower} Power!`,
          scientistLabel: `Batesian Mimicry · Modeled Front Ally Power (+${mimicPower} Power)`,
        });
      }
    }
  };
  triggerCopycat(allies);
  triggerCopycat(enemies);

  // 4. Sneaky Thief (Kleptoparasitism)
  const triggerSneakyThief = (thieves: MutableUnit[], victims: MutableUnit[]) => {
    for (const unit of thieves) {
      if (unit.creature.superpowerBadge !== 'Sneaky Thief') continue;
      let remainingToSteal = 2;
      let stolen = 0;
      let primaryTargetUid: string | undefined;

      for (const victim of victims) {
        if (remainingToSteal <= 0) break;
        if (victim.shield <= 0) continue;
        const take = Math.min(remainingToSteal, victim.shield);
        victim.shield -= take;
        remainingToSteal -= take;
        stolen += take;
        if (!primaryTargetUid) primaryTargetUid = victim.uid;
      }

      if (stolen > 0) {
        unit.shield += stolen;
        unit.shieldBoost += stolen;
        pushStep({
          kind: 'synergy',
          actorUid: unit.uid,
          targetUid: primaryTargetUid,
          badge: 'Sneaky Thief',
          kidCallout: `${unit.creature.commonName} swooped in and stole ${stolen} Shield!`,
          scientistLabel: `Kleptoparasitism · Resource Piracy (+${stolen} Shield)`,
        });
      }
    }
  };
  triggerSneakyThief(allies, enemies);
  triggerSneakyThief(enemies, allies);

  // 5. Big Bluff (Hawk-Dove Signaling)
  const triggerBigBluff = (bluffers: MutableUnit[], opponents: MutableUnit[]) => {
    const oppLead = opponents[0];
    if (!oppLead) return;
    for (const unit of bluffers) {
      if (unit.creature.superpowerBadge !== 'Big Bluff') continue;
      if (oppLead.power > unit.power) {
        const nextPower = Math.max(1, oppLead.power - 3);
        const actualDrop = oppLead.power - nextPower;
        if (actualDrop > 0) {
          oppLead.power = nextPower;
          pushStep({
            kind: 'synergy',
            actorUid: unit.uid,
            targetUid: oppLead.uid,
            badge: 'Big Bluff',
            kidCallout: `${unit.creature.commonName} puffed up big! Scared ${oppLead.creature.commonName} (-${actualDrop} Power)!`,
            scientistLabel: `Hawk-Dove Signaling · Threat Display (-${actualDrop} Opposing Power)`,
          });
        }
      }
    }
  };
  triggerBigBluff(allies, enemies);
  triggerBigBluff(enemies, allies);

  // 6. Combat Clashes (Lead vs Lead until one squad faints)
  let safetyCounter = 0;
  while (
    allies.some((u) => u.alive) &&
    enemies.some((u) => u.alive) &&
    safetyCounter < 30
  ) {
    safetyCounter += 1;
    const allyLead = allies.find((u) => u.alive);
    const enemyLead = enemies.find((u) => u.alive);
    if (!allyLead || !enemyLead) break;

    const allyStrike = allyLead.power;
    const enemyStrike = enemyLead.power;

    applyDamage(enemyLead, allyStrike);
    applyDamage(allyLead, enemyStrike);

    const knockouts: string[] = [];
    if (!enemyLead.alive) knockouts.push(`${enemyLead.creature.commonName} fainted!`);
    if (!allyLead.alive) knockouts.push(`${allyLead.creature.commonName} fainted!`);

    pushStep({
      kind: 'clash',
      actorUid: allyLead.uid,
      targetUid: enemyLead.uid,
      kidCallout:
        `${allyLead.creature.commonName} (${allyStrike}⚔️) clashed with ${enemyLead.creature.commonName} (${enemyStrike}⚔️)!` +
        (knockouts.length ? ` ${knockouts.join(' ')}` : ''),
      scientistLabel: `Direct Conflict · ${allyLead.creature.commonName} (${allyStrike} Pwr) vs ${enemyLead.creature.commonName} (${enemyStrike} Pwr)`,
    });

    // Warning Colors (Aposematism) counter-damage vs Carnivores
    if (
      allyLead.creature.superpowerBadge === 'Warning Colors' &&
      enemyLead.creature.diet === 'Carnivore' &&
      enemyLead.alive
    ) {
      applyDamage(enemyLead, 2);
      pushStep({
        kind: 'counter',
        actorUid: allyLead.uid,
        targetUid: enemyLead.uid,
        badge: 'Warning Colors',
        kidCallout: `${allyLead.creature.commonName}'s Warning Colors zapped Carnivore ${enemyLead.creature.commonName} for 2 counter-damage!${
          !enemyLead.alive ? ` ${enemyLead.creature.commonName} fainted!` : ''
        }`,
        scientistLabel: 'Aposematism · Honest Toxic Counter-Damage (+2 vs Carnivore)',
      });
    }

    if (
      enemyLead.creature.superpowerBadge === 'Warning Colors' &&
      allyLead.creature.diet === 'Carnivore' &&
      allyLead.alive
    ) {
      applyDamage(allyLead, 2);
      pushStep({
        kind: 'counter',
        actorUid: enemyLead.uid,
        targetUid: allyLead.uid,
        badge: 'Warning Colors',
        kidCallout: `${enemyLead.creature.commonName}'s Warning Colors zapped Carnivore ${allyLead.creature.commonName} for 2 counter-damage!${
          !allyLead.alive ? ` ${allyLead.creature.commonName} fainted!` : ''
        }`,
        scientistLabel: 'Aposematism · Enemy Toxic Counter-Damage (+2 vs Carnivore)',
      });
    }
  }

  const alliesRemaining = allies.some((u) => u.alive);
  const enemiesRemaining = enemies.some((u) => u.alive);
  const outcome: RoundOutcome =
    alliesRemaining && !enemiesRemaining
      ? 'win'
      : !alliesRemaining && enemiesRemaining
        ? 'loss'
        : 'draw';

  pushStep({
    kind: 'result',
    kidCallout:
      outcome === 'win'
        ? `Victory in ${round.roundName}! Your squad's strategy won the day!`
        : outcome === 'draw'
          ? `Tie match in ${round.roundName}! Both squads gave it everything!`
          : `${round.roundName} won this round — try swapping slots or new synergies!`,
    scientistLabel:
      outcome === 'win'
        ? `Payoff Matrix Resolution · Player Strategy Dominant (${round.roundName})`
        : outcome === 'draw'
          ? `Payoff Matrix Resolution · Symmetric Equilibrium Draw (${round.roundName})`
          : `Payoff Matrix Resolution · Opponent Strategy Dominant (${round.roundName})`,
  });

  return {
    roundNumber: round.roundNumber,
    roundId: round.roundId,
    roundName: round.roundName,
    emoji: round.emoji,
    isAmbush: round.isAmbush,
    traitKid: round.traitKid,
    traitScientist: round.traitScientist,
    outcome,
    steps,
    initialAllies,
    initialEnemies,
    finalAllies: snapshotUnits(allies),
    finalEnemies: snapshotUnits(enemies),
  };
}

export function simulateSquadRun(
  squad: readonly Creature[],
  rounds: readonly OpponentRound[] = OPPONENT_ROUNDS
): SquadRunResult {
  const validation = validateSquad(squad);
  if (!validation.valid) {
    return {
      valid: false,
      validationError: validation.error,
      totalEnergy: validation.totalEnergy,
      rounds: [],
      wins: 0,
      losses: 0,
      draws: 0,
      overallVictory: false,
      champion: false,
    };
  }

  const roundLogs = rounds.map((round) => simulateRound(squad, round));
  const wins = roundLogs.filter((r) => r.outcome === 'win').length;
  const losses = roundLogs.filter((r) => r.outcome === 'loss').length;
  const draws = roundLogs.filter((r) => r.outcome === 'draw').length;

  return {
    valid: true,
    totalEnergy: validation.totalEnergy,
    rounds: roundLogs,
    wins,
    losses,
    draws,
    overallVictory: wins >= 3,
    champion: wins === rounds.length,
  };
}
