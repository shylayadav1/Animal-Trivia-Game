export type CreatureGroup =
  | 'Mammal'
  | 'Bird'
  | 'Reptile'
  | 'Amphibian'
  | 'Sea Creature'
  | 'Bug';

export type CreatureHabitat =
  | 'Jungle'
  | 'Ocean'
  | 'Desert'
  | 'Arctic'
  | 'Forest'
  | 'Savanna';

export type CreatureDiet = 'Herbivore' | 'Carnivore' | 'Omnivore';

export type CreatureSize = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Giant';

export type SuperpowerBadge =
  | 'Copycat'
  | 'Buddy Helper'
  | 'Warning Colors'
  | 'Sneaky Thief'
  | 'Big Bluff'
  | 'Team Lookout';

export interface CreatureStats {
  energyCost: number; // 1-5
  power: number;      // 1-10
  shield: number;     // 0-8
}

export interface Creature {
  id: string;
  commonName: string;
  emoji: string;
  group: CreatureGroup;
  habitat: CreatureHabitat;
  diet: CreatureDiet;
  size: CreatureSize;
  superpowerBadge: SuperpowerBadge;
  funFact: string; // 3rd-grade reading level, 1 sentence
  stats: CreatureStats;
  scientist: {
    scientificName: string;
    taxonomicOrderAndFamily: string;
    gameTheoryConcept: string;
    evolutionaryExplanation: string; // 2-sentence deep dive
  };
}

export type ViewMode = 'explorer' | 'scientist';

export type GameModeTab =
  | 'animal-dive'
  | 'daily-trivia'
  | 'squad-clash'
  | 'mystery-animal'
  | 'creature-groups'
  | 'stickerbook';
