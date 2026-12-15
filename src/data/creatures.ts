import creaturesData from './creatures.json';
import { Creature } from '../types/critter';

export const CREATURES: Creature[] = creaturesData as Creature[];

export function getAllCreatures(): Creature[] {
  return CREATURES;
}

export function getCreatureById(id: string): Creature | undefined {
  return CREATURES.find((c) => c.id === id);
}

export function searchCreatures(query: string): Creature[] {
  const q = query.trim().toLowerCase();
  if (!q) return CREATURES;
  return CREATURES.filter(
    (c) =>
      c.commonName.toLowerCase().includes(q) ||
      c.scientist.scientificName.toLowerCase().includes(q) ||
      c.group.toLowerCase().includes(q) ||
      c.habitat.toLowerCase().includes(q) ||
      c.superpowerBadge.toLowerCase().includes(q)
  );
}
