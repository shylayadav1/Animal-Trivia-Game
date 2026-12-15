import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { getAllCreatures } from './data/creatures';
import { generateDailyDiveRound } from './utils/diveEngine';
import { playSound } from './utils/sound';
import {
  createDefaultState,
  loadCritterState,
  recordModeOutcome,
  saveCritterState,
  STARTER_UNLOCKED_IDS,
  STORAGE_KEY,
  unlockCreatureInState,
} from './utils/storage';
import { getLocalDateKey } from './utils/triviaEngine';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function ensureStorage() {
  const mem = createMemoryStorage();
  vi.stubGlobal('localStorage', mem);
  Object.defineProperty(window, 'localStorage', {
    value: mem,
    configurable: true,
    writable: true,
  });
}

describe('sound utility', () => {
  it('safely handles all sound kinds in jsdom with and without mute', () => {
    expect(() => playSound('tap', true)).not.toThrow();
    expect(() => playSound('win', false)).not.toThrow();
    expect(() => playSound('hit', false)).not.toThrow();
    expect(() => playSound('unlock', false)).not.toThrow();
  });
});

describe('storage utility', () => {
  beforeEach(() => {
    ensureStorage();
    localStorage.clear();
  });

  it('persists viewMode, muted, unlockedIds, animalDive, and creatureGroups under critter_clash_v1', () => {
    const initial = loadCritterState();
    expect(initial.viewMode).toBe('explorer');
    expect(initial.muted).toBe(false);
    expect(initial.unlockedIds).toEqual(STARTER_UNLOCKED_IDS);
    expect(initial.animalDive.picks).toHaveLength(5);
    expect(initial.creatureGroups.juniorIndex).toBe(0);

    const { state: unlockedState, isNew } = unlockCreatureInState(
      initial,
      'frilled-lizard'
    );
    expect(isNew).toBe(true);
    expect(unlockedState.unlockedIds).toContain('frilled-lizard');

    const { state: duplicateState, isNew: isNewDup } = unlockCreatureInState(
      unlockedState,
      'frilled-lizard'
    );
    expect(isNewDup).toBe(false);
    expect(duplicateState.unlockedIds).toEqual(unlockedState.unlockedIds);

    const scored = recordModeOutcome(
      { ...duplicateState, viewMode: 'scientist', muted: true },
      'creature-groups',
      true
    );
    saveCritterState(scored);

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();

    const reloaded = loadCritterState();
    expect(reloaded.viewMode).toBe('scientist');
    expect(reloaded.muted).toBe(true);
    expect(reloaded.unlockedIds).toContain('frilled-lizard');
    expect(reloaded.scores['creature-groups'].won).toBe(1);
    expect(reloaded.scores['creature-groups'].currentStreak).toBe(1);
  });

  it('falls back safely when localStorage has malformed JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    const state = loadCritterState();
    expect(state).toEqual(createDefaultState());
  });
});

describe('Wildling Animal Dive & Creature Groups integration', () => {
  const totalCreatures = getAllCreatures().length;

  beforeEach(() => {
    ensureStorage();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('lands on Animal Dive, allows rejecting invalid picks & scoring deep cuts across all 5 dives', () => {
    const creatures = getAllCreatures();
    const todayKey = getLocalDateKey();
    const expectedRound = generateDailyDiveRound(todayKey, creatures);

    render(<App />);

    expect(screen.getByRole('button', { name: /^Animal Dive$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Creature Groups$/i })).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: new RegExp(`Stickerbook \\(${STARTER_UNLOCKED_IDS.length}/${totalCreatures}\\)`),
      })
    ).toBeTruthy();

    expect(screen.getByRole('heading', { name: /Animal Dive/i })).toBeTruthy();

    // Test invalid pick rejection on Dive 1 without ending round
    const p0 = expectedRound.prompts[0];
    const invalidChoice = p0.quickBoard.find((c) => !p0.validIds.includes(c.id))!;
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(invalidChoice.commonName, 'i') })
    );
    expect(screen.getByText(/doesn't fit — try another!/i)).toBeTruthy();

    // Complete all 5 dives using valid picks
    for (let i = 0; i < 5; i++) {
      const prompt = expectedRound.prompts[i];
      const validChoice = prompt.quickBoard.find((c) =>
        prompt.validIds.includes(c.id)
      )!;
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(validChoice.commonName, 'i') })
      );
      expect(screen.getByText(/Deep Cuts for Maximum Depth/i)).toBeTruthy();

      if (i < 4) {
        fireEvent.click(screen.getByRole('button', { name: /Next Dive/i }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: /See Dive Summary/i }));
      }
    }

    expect(screen.getByText(/Final Ocean Depth/i)).toBeTruthy();
    const persisted = loadCritterState();
    expect(persisted.animalDive.completed).toBe(true);
    expect(persisted.animalDive.bestDepthMeters).toBeGreaterThan(0);
    expect(persisted.animalDive.streak).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: /Play Bonus Dive/i }));
    expect(screen.getByRole('heading', { name: /Bonus Dive #1/i })).toBeTruthy();
  });

  it('preserves Creature Groups board state when switching to Stickerbook and back', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Creature Groups$/i }));
    expect(screen.getByRole('heading', { name: /Creature Groups/i })).toBeTruthy();

    // Solve 1 group in Creature Groups
    const hintBtn = screen.getByRole('button', { name: /^Hint$/i });
    fireEvent.click(hintBtn);
    fireEvent.click(hintBtn);
    fireEvent.click(hintBtn);
    fireEvent.click(screen.getByRole('button', { name: /^Submit$/i }));
    expect(screen.getByRole('region', { name: /Solved categories/i })).toBeTruthy();

    // Switch to Stickerbook and verify flip card
    fireEvent.click(screen.getByRole('button', { name: /Stickerbook/i }));
    const stickerbook = screen.getByRole('region', { name: /My Stickerbook/i });
    expect(within(stickerbook).getByRole('progressbar')).toBeTruthy();

    const meerkatCard = within(stickerbook).getByTestId('sticker-unlocked-meerkat');
    fireEvent.click(within(meerkatCard).getByRole('button'));
    expect(within(stickerbook).getByTestId('sticker-details-meerkat')).toBeTruthy();

    // Switch back to Creature Groups -> solved category is STILL preserved!
    fireEvent.click(screen.getByRole('button', { name: /^Creature Groups$/i }));
    expect(screen.getByRole('region', { name: /Solved categories/i })).toBeTruthy();
  });
});
