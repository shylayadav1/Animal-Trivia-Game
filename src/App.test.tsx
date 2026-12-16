import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import App from './App';
import { CATALYSTS, ORGANISMS } from './data/evolutionData';
import {
  createInitialState,
  findNonOverlappingPosition,
  loadEvolutionState,
  MERGE_BURST_MS,
  PersistedEvolutionState,
  saveEvolutionState,
  STORAGE_KEY,
  WorkspaceItem,
} from './hooks/useEvolutionGame';
import { clearRecentSoundCues, getRecentSoundCues } from './utils/sound';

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

function ensurePointerEvent() {
  if (typeof window.PointerEvent === 'undefined') {
    class MockPointerEvent extends MouseEvent {
      pointerId: number;
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerId = params.pointerId ?? 0;
      }
    }
    vi.stubGlobal('PointerEvent', MockPointerEvent);
    Object.defineProperty(window, 'PointerEvent', {
      value: MockPointerEvent,
      configurable: true,
      writable: true,
    });
  }
}

function advanceMergeBurst(ms = MERGE_BURST_MS) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function mockBoardRect(workspace: HTMLElement, width = 1000, height = 500) {
  const cellTile = within(workspace).getByRole('button', { name: /Single Cell/i });
  const boardEl = cellTile.closest('div.group')?.parentElement;
  if (!boardEl) {
    throw new Error('Could not locate workspace board container');
  }
  vi.spyOn(boardEl, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
  return boardEl;
}

describe('CLADECRAFT Little Alchemy 2 integration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    ensureStorage();
    ensurePointerEvent();
    localStorage.clear();
    clearRecentSoundCues();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('starts fresh save with Single Cell + Warm Ocean onboarding and crafts Sea Sponge', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'CLADECRAFT' })).toBeTruthy();
    expect(screen.getByText(`1 / ${ORGANISMS.length} Species`)).toBeTruthy();
    expect(screen.getByText(/Drag/i)).toBeTruthy();

    // Click Single Cell + Warm Ocean in Discovery Library to combine via quick-combine dock
    const library = screen.getByRole('complementary', {
      name: 'Discovery Library',
    });
    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));

    // Species count updates immediately; celebration opens after MERGE_BURST_MS
    expect(screen.getByText(`2 / ${ORGANISMS.length} Species`)).toBeTruthy();
    advanceMergeBurst();

    const celebration = screen.getByRole('dialog', {
      name: 'New Discovery Celebration',
    });
    expect(within(celebration).getByText('New Species!')).toBeTruthy();
    expect(within(celebration).getByText('Single Cell + Warm Ocean')).toBeTruthy();
    fireEvent.click(within(celebration).getByRole('button', { name: /Keep Evolving!/i }));
    expect(within(library).getByRole('button', { name: /^Stinging Cells/i })).toBeTruthy();

    const saved = loadEvolutionState();
    expect(saved.discoveredOrganismIds).toContain('sea-sponge');
    expect(saved.completedQuestIds).toContain('quest-first-animal');
    expect(saved.sparks).toBe(8); // 5 start + 1 discovery + 2 quest reward
  });

  it('supports Hint Spark, mismatch nudges, Explorer/Scientist toggle, Tree of Life, and Encyclopedia reset', () => {
    render(<App />);

    // Spend 1 Hint Spark (starts at 5 -> 4)
    const hintBtn = screen.getByRole('button', { name: /Hint Spark/i });
    fireEvent.click(hintBtn);
    expect(
      screen.getByText(/Combine the first microscopic life with warm sunlit seas/i)
    ).toBeTruthy();
    expect(loadEvolutionState().sparks).toBe(4);

    // Combine Single Cell + Warm Ocean -> Sea Sponge
    const library = screen.getByRole('complementary', {
      name: 'Discovery Library',
    });
    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));
    advanceMergeBurst();

    // Try 3 invalid combos (Sea Sponge + Stinging Cells) -> friendly nudge + anti-stuck shimmer
    for (let i = 0; i < 3; i++) {
      fireEvent.click(within(library).getByRole('button', { name: /^Sea Sponge$/i }));
      fireEvent.click(within(library).getByRole('button', { name: /^Stinging Cells/i }));
    }
    expect(screen.getByText(/doesn't form a known clade branch/i)).toBeTruthy();
    expect(loadEvolutionState().consecutiveMisses).toBe(3);

    // Hovering a catalyst card reveals its 1-line trait clue
    fireEvent.mouseEnter(within(library).getByRole('button', { name: /^Warm Ocean/i }));
    expect(within(library).getByRole('note')).toBeTruthy();

    // Clean Up Board clears workspace items
    fireEvent.click(screen.getByRole('button', { name: 'Clean Up Board' }));
    expect(loadEvolutionState().workspaceItems).toHaveLength(0);

    // Toggle Scientist mode and inspect Sea Sponge card via celebration toast
    fireEvent.click(screen.getByRole('button', { name: /Scientist/i }));
    fireEvent.click(screen.getByRole('button', { name: /Inspect Card/i }));
    const detailDialog = screen.getByRole('dialog', { name: /Sea Sponge Field Card/i });
    expect(within(detailDialog).getAllByText(/Porifera/i).length).toBeGreaterThanOrEqual(1);
    expect(within(detailDialog).getByText(/choanocytes/i)).toBeTruthy();
    fireEvent.click(within(detailDialog).getByRole('button', { name: /Close specimen card/i }));

    // Open Tree of Life cladogram
    fireEvent.click(screen.getByRole('button', { name: 'Tree of Life' }));
    const treeDialog = screen.getByRole('dialog', { name: /Tree of Life Cladogram/i });
    expect(within(treeDialog).getByText('Chapter 1: Ancient Oceans')).toBeTruthy();
    expect(within(treeDialog).getAllByText('Undiscovered Branch').length).toBeGreaterThan(0);
    fireEvent.click(within(treeDialog).getByRole('button', { name: /Close Tree of Life/i }));

    // Open Encyclopedia & Reset Journal
    fireEvent.click(screen.getByRole('button', { name: /Encyclopedia & Field Quests/i }));
    const encDialog = screen.getByRole('dialog', {
      name: /Encyclopedia and Field Quests/i,
    });
    fireEvent.click(within(encDialog).getByRole('button', { name: /Reset Journal/i }));
    fireEvent.click(within(encDialog).getByRole('button', { name: 'Confirm' }));

    expect(screen.getByText(`1 / ${ORGANISMS.length} Species`)).toBeTruthy();
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(loadEvolutionState().discoveredOrganismIds).toEqual(
      createInitialState().discoveredOrganismIds
    );
  });

  it('duplicates workspace tiles on double-click and supports Same + Same combinations', () => {
    render(<App />);

    // Double-clicking Single Cell on the workspace creates a duplicate on the canvas
    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    const canvasCell = within(workspace).getByRole('button', { name: /Single Cell/i });
    fireEvent.doubleClick(canvasCell);
    expect(
      within(workspace).getAllByRole('button', { name: /Single Cell/i })
    ).toHaveLength(2);

    // Combining Single Cell + Single Cell via Discovery Library yields Sea Sponge & full-canvas celebration
    const library = screen.getByRole('complementary', {
      name: 'Discovery Library',
    });
    const cellLibBtn = within(library).getByRole('button', { name: /^Single Cell$/i });
    fireEvent.click(cellLibBtn);
    fireEvent.click(cellLibBtn);
    expect(screen.getByText(`2 / ${ORGANISMS.length} Species`)).toBeTruthy();
    advanceMergeBurst();
    fireEvent.click(screen.getByRole('button', { name: /Keep Evolving!/i }));

    // Double-clicking Sea Sponge on the workspace duplicates Sea Sponge into two tiles
    const seaSpongeCanvas = within(workspace).getByRole('button', {
      name: /Sea Sponge/i,
    });
    fireEvent.doubleClick(seaSpongeCanvas);
    expect(
      within(workspace).getAllByRole('button', { name: /Sea Sponge/i })
    ).toHaveLength(2);

    // Combining Warm Ocean + Warm Ocean synthesizes Deep Ocean
    const oceanLibBtn = within(library).getByRole('button', { name: /^Warm Ocean/i });
    fireEvent.click(oceanLibBtn);
    fireEvent.click(oceanLibBtn);
    advanceMergeBurst();
    expect(loadEvolutionState().unlockedCatalystIds).toContain('deep-ocean');
  });

  it('preserves QA fixes: pointerCancel resets drag, celebration card scrolls, and hint double-spend is guarded', () => {
    render(<App />);

    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    mockBoardRect(workspace, 1000, 500);

    const cellTile = within(workspace).getByRole('button', { name: /Single Cell/i });
    const oceanTile = within(workspace).getByRole('button', { name: /Warm Ocean/i });

    // Start dragging Single Cell near Warm Ocean so grab + magnetic state become active
    fireEvent.pointerDown(cellTile, { pointerId: 1, button: 0, clientX: 320, clientY: 210 });
    fireEvent.pointerMove(cellTile, { pointerId: 1, clientX: 600, clientY: 210 });
    expect(cellTile.className).toContain('la-item-grabbed');
    expect(oceanTile.getAttribute('data-magnetic-target')).toBe('true');

    // pointerCancel must clear both draggingId and hoverTargetId
    fireEvent.pointerCancel(cellTile, { pointerId: 1 });
    expect(cellTile.className).toContain('la-item-rest');
    expect(cellTile.className).not.toContain('la-item-grabbed');
    expect(oceanTile.getAttribute('data-magnetic-target')).toBeNull();

    // Hint Spark double-spend guard while activeHint is already displayed
    const hintBtn = screen.getByRole('button', { name: /Hint Spark/i });
    fireEvent.click(hintBtn);
    expect(loadEvolutionState().sparks).toBe(4);
    fireEvent.click(hintBtn);
    expect(loadEvolutionState().sparks).toBe(4);

    // Verify celebration modal card retains max-h-full overflow-y-auto for 720p safety
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });
    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));
    advanceMergeBurst();

    const celebration = screen.getByRole('dialog', {
      name: 'New Discovery Celebration',
    });
    const innerCard = celebration.firstElementChild as HTMLElement;
    expect(innerCard.className).toContain('max-h-full');
    expect(innerCard.className).toContain('overflow-y-auto');

    // Verify 0 sparks blocks hint spend
    cleanup();
    const zeroSparkState: PersistedEvolutionState = {
      ...createInitialState(),
      sparks: 0,
    };
    saveEvolutionState(zeroSparkState);
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Hint Spark/i }));
    expect(loadEvolutionState().sparks).toBe(0);
    expect(
      screen.getByText(/Discover more branches or complete a Field Quest for more Sparks!/i)
    ).toBeTruthy();
  });

  it('P1: shows 36th species card first, then Evolution Complete modal + complete cue on dismiss, and HUD Trophy re-opens it', () => {
    const thirtyFive = ORGANISMS.filter((o) => o.id !== 'modern-human').map((o) => o.id);
    const seeded: PersistedEvolutionState = {
      ...createInitialState(),
      discoveredOrganismIds: thirtyFive,
      unlockedCatalystIds: CATALYSTS.map((c) => c.id),
      sparks: 12,
      hasShownCompletionCelebration: false,
    };
    saveEvolutionState(seeded);

    render(<App />);
    expect(
      screen.getByText(`${ORGANISMS.length - 1} / ${ORGANISMS.length} Species`)
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Evolution Complete Summary' })
    ).toBeNull();

    // Combine Early Hominin + Early Hominin -> Modern Human (36th species)
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });
    const homininBtn = within(library).getByRole('button', { name: /^Early Hominin$/i });
    fireEvent.click(homininBtn);
    fireEvent.click(homininBtn);
    advanceMergeBurst();

    // Final species New Discovery Celebration must appear FIRST, before Evolution Complete modal
    const celebration = screen.getByRole('dialog', {
      name: 'New Discovery Celebration',
    });
    expect(
      within(celebration).getByRole('heading', { name: /Modern Human/i })
    ).toBeTruthy();
    expect(
      screen.queryByRole('dialog', { name: 'Evolution Complete!' })
    ).toBeNull();

    clearRecentSoundCues();
    fireEvent.click(within(celebration).getByRole('button', { name: /Keep Evolving!/i }));

    // Dismissing 36th species card opens Evolution Complete modal and plays 'complete'
    const completeModal = screen.getByRole('dialog', { name: 'Evolution Complete!' });
    expect(
      within(completeModal).getByText(`${ORGANISMS.length} / ${ORGANISMS.length} Species`)
    ).toBeTruthy();
    expect(getRecentSoundCues()).toContain('complete');
    expect(loadEvolutionState().hasShownCompletionCelebration).toBe(true);

    // Close and re-open via HUD Trophy button
    fireEvent.click(within(completeModal).getByRole('button', { name: /Keep Exploring/i }));
    expect(
      screen.queryByRole('dialog', { name: 'Evolution Complete!' })
    ).toBeNull();

    const trophyBtn = screen.getByRole('button', { name: 'Evolution Complete Summary' });
    fireEvent.click(trophyBtn);
    expect(screen.getByRole('dialog', { name: 'Evolution Complete!' })).toBeTruthy();
  });

  it('P2: snaps in pixel space (~90px) both horizontally and vertically with neutral magnetic ring and no recipe spoilers', () => {
    const seeded: PersistedEvolutionState = {
      ...createInitialState(),
      discoveredOrganismIds: ['single-cell', 'sea-sponge'],
      unlockedCatalystIds: ['warm-ocean', 'stinging-cells'],
      workspaceItems: [
        {
          instanceId: 'cell-1',
          itemId: 'single-cell',
          kind: 'organism',
          xPercent: 32,
          yPercent: 42,
        },
        {
          instanceId: 'ocean-1',
          itemId: 'warm-ocean',
          kind: 'catalyst',
          xPercent: 64,
          yPercent: 42,
        },
        {
          instanceId: 'sponge-1',
          itemId: 'sea-sponge',
          kind: 'organism',
          xPercent: 20,
          yPercent: 70,
        },
        {
          instanceId: 'sting-1',
          itemId: 'stinging-cells',
          kind: 'catalyst',
          xPercent: 80,
          yPercent: 70,
        },
      ],
    };
    saveEvolutionState(seeded);

    render(<App />);
    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    mockBoardRect(workspace, 1000, 500);

    const cellTile = within(workspace).getByRole('button', { name: /Single Cell/i });
    const oceanTile = within(workspace).getByRole('button', { name: /Warm Ocean/i });

    // Warm Ocean is at (64%, 42%) => (640px, 210px)
    // Horizontal: 80px away (< 90px) => snaps; 110px away (> 90px) => does not snap
    fireEvent.pointerDown(cellTile, { pointerId: 1, button: 0, clientX: 320, clientY: 210 });
    fireEvent.pointerMove(cellTile, { pointerId: 1, clientX: 560, clientY: 210 });
    expect(oceanTile.getAttribute('data-magnetic-target')).toBe('true');
    expect(oceanTile.className).toContain('scale-105');
    expect(oceanTile.className).toContain('ring-[#B8862D]');
    const validClassSnapshot = oceanTile.className;

    fireEvent.pointerMove(cellTile, { pointerId: 1, clientX: 530, clientY: 210 });
    expect(oceanTile.getAttribute('data-magnetic-target')).toBeNull();

    // Vertical: 80px away (< 90px) => snaps; 110px away (> 90px) => does not snap
    fireEvent.pointerMove(cellTile, { pointerId: 1, clientX: 640, clientY: 130 });
    expect(oceanTile.getAttribute('data-magnetic-target')).toBe('true');

    fireEvent.pointerMove(cellTile, { pointerId: 1, clientX: 640, clientY: 100 });
    expect(oceanTile.getAttribute('data-magnetic-target')).toBeNull();
    fireEvent.pointerCancel(cellTile, { pointerId: 1 });

    // Invalid pair (Sea Sponge + Stinging Cells at (800px, 350px)) gets identical neutral magnetic treatment
    const spongeTile = within(workspace).getByRole('button', { name: /Sea Sponge/i });
    const stingTile = within(workspace).getByRole('button', { name: /Stinging Cells/i });
    fireEvent.pointerDown(spongeTile, { pointerId: 2, button: 0, clientX: 200, clientY: 350 });
    fireEvent.pointerMove(spongeTile, { pointerId: 2, clientX: 730, clientY: 350 });
    expect(stingTile.getAttribute('data-magnetic-target')).toBe('true');
    expect(stingTile.className).toContain('scale-105');
    expect(stingTile.className).toContain('ring-[#B8862D]');
    // Confirm magnetic ring tokens are identical regardless of recipe validity
    expect(validClassSnapshot).toContain('ring-2 ring-[#B8862D]');
    fireEvent.pointerCancel(spongeTile, { pointerId: 2 });
  });

  it('P3: renders merge burst + confetti before 220ms celebration delay and records merge/win/unlock/mismatch audio cues', () => {
    render(<App />);
    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });

    // 1. Valid new species combine: Single Cell + Warm Ocean
    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));

    // Before 220ms: merge-burst & confetti appear, celebration modal is NOT open yet
    advanceMergeBurst(150);
    expect(screen.getByTestId('merge-burst')).toBeTruthy();
    expect(workspace.querySelectorAll('.confetti-piece').length).toBeGreaterThan(0);
    expect(
      screen.queryByRole('dialog', { name: 'New Discovery Celebration' })
    ).toBeNull();
    expect(getRecentSoundCues()).toContain('merge');
    expect(getRecentSoundCues()).not.toContain('win');

    // At >= 220ms: celebration opens and 'win' plays after 'merge'
    advanceMergeBurst(80);
    expect(
      screen.getByRole('dialog', { name: 'New Discovery Celebration' })
    ).toBeTruthy();
    const cuesAfterNew = getRecentSoundCues();
    expect(cuesAfterNew.indexOf('merge')).toBeLessThan(cuesAfterNew.lastIndexOf('win'));
    fireEvent.click(screen.getByRole('button', { name: /Keep Evolving!/i }));

    // 2. Repeat combine: Single Cell + Warm Ocean again -> 'merge' then 'unlock'
    clearRecentSoundCues();
    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));
    advanceMergeBurst();
    const cuesAfterRepeat = getRecentSoundCues();
    expect(cuesAfterRepeat).toContain('merge');
    expect(cuesAfterRepeat).toContain('unlock');
    expect(cuesAfterRepeat.indexOf('merge')).toBeLessThan(
      cuesAfterRepeat.lastIndexOf('unlock')
    );

    // 3. Mismatch combine: Sea Sponge + Stinging Cells -> 'mismatch'
    clearRecentSoundCues();
    fireEvent.click(within(library).getByRole('button', { name: /^Sea Sponge$/i }));
    fireEvent.click(within(library).getByRole('button', { name: /^Stinging Cells/i }));
    expect(getRecentSoundCues()).toContain('mismatch');
  });

  it('P4: removes single tiles via hover X and right-click without dock selection, and spawns without overlapping within bounds', () => {
    // Pure helper verification
    const placed: WorkspaceItem[] = [];
    for (let i = 0; i < 8; i++) {
      const pos = findNonOverlappingPosition(46, 40, placed);
      expect(pos.xPercent).toBeGreaterThanOrEqual(12);
      expect(pos.xPercent).toBeLessThanOrEqual(88);
      expect(pos.yPercent).toBeGreaterThanOrEqual(16);
      expect(pos.yPercent).toBeLessThanOrEqual(76);
      for (const existing of placed) {
        expect(pos.xPercent === existing.xPercent && pos.yPercent === existing.yPercent).toBe(
          false
        );
      }
      placed.push({
        instanceId: `p-${i}`,
        itemId: 'single-cell',
        kind: 'organism',
        xPercent: pos.xPercent,
        yPercent: pos.yPercent,
      });
    }

    render(<App />);
    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });

    // Spawn 4 more Single Cell tiles via '+' button and verify non-identical coordinates within [12, 88] x [16, 76]
    const placeCellBtn = within(library).getByRole('button', {
      name: 'Place Single Cell on canvas',
    });
    for (let i = 0; i < 4; i++) {
      fireEvent.click(placeCellBtn);
    }

    const saved = loadEvolutionState();
    const cellTiles = saved.workspaceItems.filter((w) => w.itemId === 'single-cell');
    expect(cellTiles).toHaveLength(5);
    const coordKeys = new Set(cellTiles.map((w) => `${w.xPercent},${w.yPercent}`));
    expect(coordKeys.size).toBe(5);
    for (const tile of cellTiles) {
      expect(tile.xPercent).toBeGreaterThanOrEqual(12);
      expect(tile.xPercent).toBeLessThanOrEqual(88);
      expect(tile.yPercent).toBeGreaterThanOrEqual(16);
      expect(tile.yPercent).toBeLessThanOrEqual(76);
    }

    // Remove one tile using hover '×' button without filling dock Slot 1
    const removeButtons = within(workspace).getAllByRole('button', {
      name: 'Remove tile',
    });
    const beforeCount = loadEvolutionState().workspaceItems.length;
    fireEvent.click(removeButtons[0]);
    expect(loadEvolutionState().workspaceItems.length).toBe(beforeCount - 1);
    expect(screen.getByRole('button', { name: 'Slot 1: Pick any item' })).toBeTruthy();

    // Remove another tile using right-click (contextmenu) without filling dock Slot 1
    const oceanTile = within(workspace).getByRole('button', { name: /Warm Ocean/i });
    fireEvent.contextMenu(oceanTile);
    expect(loadEvolutionState().workspaceItems.length).toBe(beforeCount - 2);
    expect(within(workspace).queryByRole('button', { name: /Warm Ocean/i })).toBeNull();
    expect(screen.getByRole('button', { name: 'Slot 1: Pick any item' })).toBeTruthy();
  });

  it('P5: unwinds Escape strictly top-to-bottom, gates H shortcut on search input, and pulses Slot 2 when Slot 1 is filled', () => {
    const allSpecies = ORGANISMS.map((o) => o.id);
    saveEvolutionState({
      ...createInitialState(),
      discoveredOrganismIds: allSpecies,
      unlockedCatalystIds: CATALYSTS.map((c) => c.id),
      sparks: 10,
      hasShownCompletionCelebration: true,
    });

    render(<App />);
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });

    // Slot 2 pulses when Slot 1 is filled
    const slot2Idle = screen.getByRole('button', { name: 'Slot 2: Pick second item' });
    expect(slot2Idle.className).not.toContain('animate-pulse');

    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    const slot2Active = screen.getByRole('button', { name: 'Slot 2: Pick second item' });
    expect(slot2Active.className).toContain('animate-pulse');

    // H shortcut is ignored when focus/target is inside search input
    const searchInput = within(library).getByRole('searchbox', {
      name: 'Search library',
    });
    searchInput.focus();
    fireEvent.keyDown(searchInput, { key: 'h' });
    expect(loadEvolutionState().sparks).toBe(10);

    // H shortcut triggers Hint Spark when outside inputs
    searchInput.blur();
    fireEvent.keyDown(window, { key: 'h' });
    // All 36 species already discovered -> hint says every species discovered, sparks stay 10;
    // verify real hint spend on fresh state below, and test Escape layering here:
    // Open EvolutionCompleteModal -> TreeOfLifeModal -> SpecimenDetailModal stack
    fireEvent.click(screen.getByRole('button', { name: 'Tree of Life' }));
    const treeDialog = screen.getByRole('dialog', { name: /Tree of Life Cladogram/i });
    fireEvent.click(within(treeDialog).getByRole('button', { name: /^Single Cell/i }));
    expect(screen.getByRole('dialog', { name: /Single Cell Field Card/i })).toBeTruthy();

    // Escape 1: closes SpecimenDetailModal, leaving TreeOfLifeModal open
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Single Cell Field Card/i })).toBeNull();
    expect(screen.getByRole('dialog', { name: /Tree of Life Cladogram/i })).toBeTruthy();

    // Escape 2: closes TreeOfLifeModal
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Tree of Life Cladogram/i })).toBeNull();

    // Open EvolutionCompleteModal -> Escape closes it
    fireEvent.click(screen.getByRole('button', { name: 'Evolution Complete Summary' }));
    expect(screen.getByRole('dialog', { name: 'Evolution Complete!' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Evolution Complete!' })).toBeNull();

    // Open EncyclopediaModal -> Escape closes it
    fireEvent.click(screen.getByRole('button', { name: /Encyclopedia & Field Quests/i }));
    expect(
      screen.getByRole('dialog', { name: /Encyclopedia and Field Quests/i })
    ).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /Encyclopedia and Field Quests/i })
    ).toBeNull();

    // Test fresh state for H shortcut spend + discoveryToast -> activeHint -> slot1 Escape chain
    cleanup();
    localStorage.clear();
    render(<App />);
    const freshLibrary = screen.getByRole('complementary', { name: 'Discovery Library' });

    // Combine Single Cell + Warm Ocean -> discoveryToast opens, then open SpecimenDetailModal on top
    fireEvent.click(within(freshLibrary).getByRole('button', { name: /^Single Cell$/i }));
    fireEvent.click(within(freshLibrary).getByRole('button', { name: /^Warm Ocean/i }));
    advanceMergeBurst();
    fireEvent.click(screen.getByRole('button', { name: /Inspect Card/i }));
    expect(screen.getByRole('dialog', { name: /Sea Sponge Field Card/i })).toBeTruthy();
    expect(
      screen.getByRole('dialog', { name: 'New Discovery Celebration' })
    ).toBeTruthy();

    // Escape 1 closes SpecimenDetailModal, discoveryToast stays open
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Sea Sponge Field Card/i })).toBeNull();
    expect(
      screen.getByRole('dialog', { name: 'New Discovery Celebration' })
    ).toBeTruthy();

    // Escape 2 dismisses discoveryToast
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: 'New Discovery Celebration' })
    ).toBeNull();

    // Fill Slot 1 AND open activeHint via 'H' key
    fireEvent.click(within(freshLibrary).getByRole('button', { name: /^Single Cell$/i }));
    const sparksBeforeH = loadEvolutionState().sparks;
    fireEvent.keyDown(window, { key: 'h' });
    expect(loadEvolutionState().sparks).toBe(sparksBeforeH - 1);
    expect(screen.getByRole('button', { name: 'Dismiss hint' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Clear Single Cell from Slot 1/i })
    ).toBeTruthy();

    // Escape 3 dismisses activeHint while preserving Slot 1
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('button', { name: 'Dismiss hint' })).toBeNull();
    expect(
      screen.getByRole('button', { name: /Clear Single Cell from Slot 1/i })
    ).toBeTruthy();

    // Escape 4 clears Slot 1
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Slot 1: Pick any item' })).toBeTruthy();
  });

  it('R2: supports Restore Starters, localized mismatch recoil + 3.8s auto-fade, canvas Inspect specimen, library filters/sort, and Pin Slot 1', () => {
    const seeded: PersistedEvolutionState = {
      ...createInitialState(),
      discoveredOrganismIds: ['single-cell', 'sea-sponge'],
      unlockedCatalystIds: ['warm-ocean', 'stinging-cells'],
    };
    saveEvolutionState(seeded);

    render(<App />);
    const workspace = screen.getByRole('region', { name: 'Evolution Workspace' });
    const library = screen.getByRole('complementary', { name: 'Discovery Library' });

    // 1. Canvas tile "Inspect specimen" opens SpecimenDetailModal without selecting dock slots
    const inspectBtn = within(workspace).getByRole('button', {
      name: 'Inspect specimen',
    });
    fireEvent.click(inspectBtn);
    expect(screen.getByRole('dialog', { name: /Single Cell Field Card/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Slot 1: Pick any item' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Close specimen card/i }));

    // 2. Empty-bench "Restore Starters"
    fireEvent.click(screen.getByRole('button', { name: 'Clean Up Board' }));
    expect(screen.getByText('Your specimen bench is clear.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Restore Starters' }));
    expect(within(workspace).getByRole('button', { name: /Single Cell/i })).toBeTruthy();
    expect(within(workspace).getByRole('button', { name: /Warm Ocean/i })).toBeTruthy();

    // 3. Localized mismatch recoil on drag-drop (tile wiggle, not whole board) + 3.8s auto-fade
    mockBoardRect(workspace, 1000, 500);
    const cellTile = within(workspace).getByRole('button', { name: /Single Cell/i });
    // Single Cell + Warm Ocean is valid, so spawn Stinging Cells and drag Single Cell onto it?
    // Actually Single Cell + Stinging Cells IS valid (Jellyfish)! Let's spawn Sea Sponge at (64%, 42%) or test Sea Sponge + Warm Ocean (invalid).
    fireEvent.click(
      within(library).getByRole('button', { name: 'Place Sea Sponge on canvas' })
    );
    const spongeTile = within(workspace).getByRole('button', { name: /Sea Sponge/i });
    const oceanTile = within(workspace).getByRole('button', { name: /Warm Ocean/i });
    // Drag Sea Sponge onto Warm Ocean at (64%, 42%) -> (640px, 210px) -> invalid!
    fireEvent.pointerDown(spongeTile, { pointerId: 3, button: 0, clientX: 460, clientY: 200 });
    fireEvent.pointerMove(spongeTile, { pointerId: 3, clientX: 640, clientY: 210 });
    fireEvent.pointerUp(spongeTile, { pointerId: 3, clientX: 640, clientY: 210 });

    expect(spongeTile.className).toContain('animate-wiggle');
    expect(oceanTile.className).toContain('animate-wiggle');
    expect(cellTile.className).not.toContain('animate-wiggle');
    expect(workspace.className).not.toContain('animate-wiggle');
    expect(screen.getByRole('status')).toBeTruthy();

    // Mismatch message auto-fades after 3800ms
    act(() => {
      vi.advanceTimersByTime(3800);
    });
    expect(screen.queryByRole('status')).toBeNull();

    // 4. Pin Slot 1 preserves slot1 across BOTH match and mismatch, and dock mismatch wiggles dock
    const pinBtn = screen.getByRole('button', { name: 'Pin Slot 1' });
    fireEvent.click(pinBtn);
    expect(pinBtn.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(within(library).getByRole('button', { name: /^Single Cell$/i }));
    // Match: Single Cell + Warm Ocean -> Sea Sponge (repeat toast), Slot 1 remains Single Cell
    fireEvent.click(within(library).getByRole('button', { name: /^Warm Ocean/i }));
    advanceMergeBurst();
    fireEvent.click(screen.getByRole('button', { name: /Close discovery toast/i }));
    expect(
      screen.getByRole('button', { name: /Clear Single Cell from Slot 1/i })
    ).toBeTruthy();

    // Mismatch: Single Cell + Sea Sponge -> dock wiggles, Slot 1 still remains Single Cell
    fireEvent.click(within(library).getByRole('button', { name: /^Sea Sponge$/i }));
    const dock = screen.getByLabelText('Quick Combine Dock');
    expect(dock.className).toContain('animate-wiggle');
    expect(
      screen.getByRole('button', { name: /Clear Single Cell from Slot 1/i })
    ).toBeTruthy();

    // 5. Library search clear, Reset Filters, and Sort library toggle
    const searchInput = within(library).getByRole('searchbox', {
      name: 'Search library',
    });
    fireEvent.change(searchInput, { target: { value: 'xyznonexistent' } });
    expect(within(library).getByText('No matching specimens or traits.')).toBeTruthy();
    fireEvent.click(within(library).getByRole('button', { name: 'Clear search' }));
    expect((searchInput as HTMLInputElement).value).toBe('');
    expect(within(library).getByRole('button', { name: /^Single Cell$/i })).toBeTruthy();

    fireEvent.change(searchInput, { target: { value: 'xyznonexistent' } });
    fireEvent.click(within(library).getByRole('button', { name: 'Reset Filters' }));
    expect((searchInput as HTMLInputElement).value).toBe('');

    const sortSelect = within(library).getByRole('combobox', {
      name: 'Sort library',
    }) as HTMLSelectElement;
    fireEvent.change(sortSelect, { target: { value: 'az' } });
    expect(sortSelect.value).toBe('az');
    const creatureSection = within(library).getByRole('region', {
      name: 'Unlocked Creatures',
    });
    const creatureNames = within(creatureSection)
      .getAllByRole('button')
      .filter((b) => !b.getAttribute('aria-label')?.startsWith('Place '))
      .map((b) => b.textContent?.trim() ?? '');
    expect(creatureNames).toEqual(['Sea Sponge', 'Single Cell']);

    fireEvent.change(sortSelect, { target: { value: 'open' } });
    expect(sortSelect.value).toBe('open');
  });

  it('P1+P3 regression: rapid double-combine across 38th and 39th species defers Evolution Complete until final species celebration is dismissed', () => {
    const thirtySeven = ORGANISMS.filter(
      (o) => o.id !== 'bat' && o.id !== 'modern-human'
    ).map((o) => o.id);
    saveEvolutionState({
      ...createInitialState(),
      discoveredOrganismIds: thirtySeven,
      unlockedCatalystIds: CATALYSTS.map((c) => c.id),
      sparks: 10,
      hasShownCompletionCelebration: false,
    });

    render(<App />);
    expect(
      screen.getByText(`${ORGANISMS.length - 2} / ${ORGANISMS.length} Species`)
    ).toBeTruthy();

    const library = screen.getByRole('complementary', { name: 'Discovery Library' });

    // t = 0ms: combine Early Burrowing Mammal + Night Sky & Echolocation -> 38th species (Bat)
    fireEvent.click(
      within(library).getByRole('button', { name: /^Early Burrowing Mammal$/i })
    );
    fireEvent.click(
      within(library).getByRole('button', { name: /^Night Sky & Echolocation/i })
    );

    // t = 50ms: combine Early Hominin + Early Hominin -> 39th species (Modern Human), flushing Bat celebration
    advanceMergeBurst(50);
    const homininBtn = within(library).getByRole('button', { name: /^Early Hominin$/i });
    fireEvent.click(homininBtn);
    fireEvent.click(homininBtn);

    const batCelebration = screen.getByRole('dialog', {
      name: 'New Discovery Celebration',
    });
    expect(within(batCelebration).getByRole('heading', { name: /^Bat$/i })).toBeTruthy();

    // t = 100ms: dismiss Bat celebration -> Evolution Complete must NOT open while Modern Human toast is pending
    advanceMergeBurst(50);
    clearRecentSoundCues();
    fireEvent.click(
      within(batCelebration).getByRole('button', { name: /Keep Evolving!/i })
    );
    expect(
      screen.queryByRole('dialog', { name: 'Evolution Complete!' })
    ).toBeNull();
    expect(getRecentSoundCues()).not.toContain('complete');

    // Advance past 220ms -> Modern Human celebration opens first
    advanceMergeBurst(MERGE_BURST_MS);
    const finalCelebration = screen.getByRole('dialog', {
      name: 'New Discovery Celebration',
    });
    expect(
      within(finalCelebration).getByRole('heading', { name: /Modern Human/i })
    ).toBeTruthy();
    expect(
      screen.queryByRole('dialog', { name: 'Evolution Complete!' })
    ).toBeNull();

    // Dismiss Modern Human celebration -> Evolution Complete opens and 'complete' fires
    fireEvent.click(
      within(finalCelebration).getByRole('button', { name: /Keep Evolving!/i })
    );
    expect(screen.getByRole('dialog', { name: 'Evolution Complete!' })).toBeTruthy();
    expect(getRecentSoundCues()).toContain('complete');
  });
});
