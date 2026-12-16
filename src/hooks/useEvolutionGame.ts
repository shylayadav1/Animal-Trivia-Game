import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATALYST_BY_ID,
  Catalyst,
  ChapterId,
  FIELD_QUESTS,
  findNextMagnifyingHint,
  getChapterCatalystsToUnlock,
  getCompatibleCatalystIdsForOrganism,
  getMismatchFeedbackAny,
  ORGANISM_BY_ID,
  ORGANISMS,
  Organism,
  tryCombineAny,
} from '../data/evolutionData';
import { playSound } from '../utils/sound';

export type ViewMode = 'explorer' | 'scientist';

export type WorkspaceItemKind = 'organism' | 'catalyst';

export interface WorkspaceItem {
  instanceId: string;
  itemId: string;
  kind: WorkspaceItemKind;
  xPercent: number;
  yPercent: number;
  justCreated?: boolean;
}

export interface DockSlotSelection {
  itemId: string;
  kind: WorkspaceItemKind;
}

export interface PersistedEvolutionState {
  discoveredOrganismIds: string[];
  unlockedCatalystIds: string[];
  completedRecipeIds: string[];
  completedQuestIds: string[];
  workspaceItems: WorkspaceItem[];
  sparks: number;
  viewMode: ViewMode;
  muted: boolean;
  consecutiveMisses: number;
  hasShownCompletionCelebration: boolean;
}

export interface DiscoveryToast {
  resultKind: 'organism' | 'catalyst';
  organism?: Organism;
  catalyst?: Catalyst;
  formulaLabel?: string;
  isNew: boolean;
  completedQuests: string[];
  unlockedChapterNotice?: string;
}

export interface ActiveHint {
  organismId?: string;
  catalystId?: string;
  riddle: string;
}

export interface ConfettiBurst {
  id: number;
  xPercent: number;
  yPercent: number;
}

export interface MergeBurst {
  id: number;
  xPercent: number;
  yPercent: number;
}

export const STORAGE_KEY = 'cladecraft_alchemy_v1';
export const MERGE_BURST_MS = 220;

const X_MIN = 12;
const X_MAX = 88;
const Y_MIN = 16;
const Y_MAX = 76;

let instanceCounter = 1;
let confettiCounter = 1;
function nextInstanceId(prefix: string): string {
  instanceCounter += 1;
  return `${prefix}-${Date.now()}-${instanceCounter}`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function findNonOverlappingPosition(
  targetX: number,
  targetY: number,
  existing: WorkspaceItem[]
): { xPercent: number; yPercent: number } {
  const seedX = clamp(targetX, X_MIN, X_MAX);
  const seedY = clamp(targetY, Y_MIN, Y_MAX);

  const collides = (cx: number, cy: number) =>
    existing.some(
      (item) => Math.hypot((item.xPercent - cx) / 11, (item.yPercent - cy) / 12) < 1
    );

  if (!collides(seedX, seedY)) {
    return { xPercent: seedX, yPercent: seedY };
  }

  let bestCandidate = { xPercent: seedX, yPercent: seedY };
  let bestMinDist = -1;

  for (let step = 1; step <= 36; step += 1) {
    const angle = step * 0.9;
    const ringRadius = 7 + Math.floor(step / 6) * 5;
    const candX = clamp(seedX + Math.cos(angle) * ringRadius * 1.15, X_MIN, X_MAX);
    const candY = clamp(seedY + Math.sin(angle) * ringRadius, Y_MIN, Y_MAX);

    if (!collides(candX, candY)) {
      return { xPercent: candX, yPercent: candY };
    }

    let minDist = Infinity;
    for (const item of existing) {
      const d = Math.hypot((item.xPercent - candX) / 11, (item.yPercent - candY) / 12);
      if (d < minDist) minDist = d;
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestCandidate = { xPercent: candX, yPercent: candY };
    }
  }

  return bestCandidate;
}

export function createInitialState(): PersistedEvolutionState {
  return {
    discoveredOrganismIds: ['single-cell'],
    unlockedCatalystIds: ['warm-ocean'],
    completedRecipeIds: [],
    completedQuestIds: [],
    workspaceItems: [
      {
        instanceId: 'starter-cell',
        itemId: 'single-cell',
        kind: 'organism',
        xPercent: 32,
        yPercent: 42,
      },
      {
        instanceId: 'starter-ocean',
        itemId: 'warm-ocean',
        kind: 'catalyst',
        xPercent: 64,
        yPercent: 42,
      },
    ],
    sparks: 5,
    viewMode: 'explorer',
    muted: false,
    consecutiveMisses: 0,
    hasShownCompletionCelebration: false,
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadEvolutionState(): PersistedEvolutionState {
  const fallback = createInitialState();
  try {
    const storage = getStorage();
    if (!storage || typeof storage.getItem !== 'function') return fallback;
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedEvolutionState>;
    const discoveredOrganismIds = Array.isArray(parsed.discoveredOrganismIds)
      ? Array.from(
          new Set([
            'single-cell',
            ...parsed.discoveredOrganismIds.filter(
              (id): id is string => typeof id === 'string' && ORGANISM_BY_ID.has(id)
            ),
          ])
        )
      : fallback.discoveredOrganismIds;

    const unlockedCatalystIds = Array.isArray(parsed.unlockedCatalystIds)
      ? Array.from(
          new Set([
            'warm-ocean',
            ...parsed.unlockedCatalystIds.filter(
              (id): id is string => typeof id === 'string' && CATALYST_BY_ID.has(id)
            ),
          ])
        )
      : fallback.unlockedCatalystIds;

    const workspaceItems = Array.isArray(parsed.workspaceItems)
      ? parsed.workspaceItems.filter(
          (w): w is WorkspaceItem =>
            Boolean(w) &&
            typeof w.instanceId === 'string' &&
            typeof w.itemId === 'string' &&
            (w.kind === 'organism' || w.kind === 'catalyst') &&
            typeof w.xPercent === 'number' &&
            typeof w.yPercent === 'number'
        )
      : fallback.workspaceItems;

    return {
      discoveredOrganismIds,
      unlockedCatalystIds,
      completedRecipeIds: Array.isArray(parsed.completedRecipeIds)
        ? parsed.completedRecipeIds.filter((id): id is string => typeof id === 'string')
        : [],
      completedQuestIds: Array.isArray(parsed.completedQuestIds)
        ? parsed.completedQuestIds.filter((id): id is string => typeof id === 'string')
        : [],
      workspaceItems,
      sparks:
        typeof parsed.sparks === 'number' && parsed.sparks >= 0
          ? parsed.sparks
          : 5,
      viewMode: parsed.viewMode === 'scientist' ? 'scientist' : 'explorer',
      muted: Boolean(parsed.muted),
      consecutiveMisses:
        typeof parsed.consecutiveMisses === 'number' && parsed.consecutiveMisses >= 0
          ? parsed.consecutiveMisses
          : 0,
      hasShownCompletionCelebration: Boolean(parsed.hasShownCompletionCelebration),
    };
  } catch {
    return fallback;
  }
}

export function saveEvolutionState(state: PersistedEvolutionState): void {
  try {
    const storage = getStorage();
    if (!storage || typeof storage.setItem !== 'function') return;
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getHighestUnlockedChapter(
  discoveredOrganismIds: string[],
  unlockedCatalystIds: string[]
): ChapterId {
  const discovered = new Set(discoveredOrganismIds);
  const catalysts = new Set(unlockedCatalystIds);
  if (
    catalysts.has('savanna-upright') ||
    discovered.has('modern-whale') ||
    discovered.has('modern-birds')
  ) {
    return 4;
  }
  if (catalysts.has('asteroid-strike') || discovered.has('cenozoic-mammal-boom')) {
    return 3;
  }
  if (catalysts.has('shallow-swamp') || discovered.has('tiktaalik')) {
    return 2;
  }
  return 1;
}

export function useEvolutionGame() {
  const [state, setState] = useState<PersistedEvolutionState>(() =>
    loadEvolutionState()
  );
  const [slot1, setSlot1] = useState<DockSlotSelection | null>(null);
  const [slot2, setSlot2] = useState<DockSlotSelection | null>(null);
  const [pinSlot1, setPinSlot1] = useState(false);
  const [lastMissOrganismId, setLastMissOrganismId] = useState<string | null>(null);
  const [discoveryToast, setDiscoveryToast] = useState<DiscoveryToast | null>(null);
  const [mismatchMessage, setMismatchMessage] = useState<string | null>(null);
  const [wiggleInstanceIds, setWiggleInstanceIds] = useState<string[]>([]);
  const [wiggleDock, setWiggleDock] = useState(false);
  const [activeHint, setActiveHint] = useState<ActiveHint | null>(null);
  const [confetti, setConfetti] = useState<ConfettiBurst | null>(null);
  const [mergeBurst, setMergeBurst] = useState<MergeBurst | null>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  const mutedRef = useRef(state.muted);
  mutedRef.current = state.muted;

  const slot1Ref = useRef(slot1);
  slot1Ref.current = slot1;

  const activeHintRef = useRef(activeHint);
  activeHintRef.current = activeHint;

  const toastTimerRef = useRef<number | null>(null);
  const pendingToastRef = useRef<DiscoveryToast | null>(null);

  useEffect(() => {
    saveEvolutionState(state);
  }, [state]);

  useEffect(() => {
    if (wiggleInstanceIds.length === 0) return;
    const t = window.setTimeout(() => setWiggleInstanceIds([]), 380);
    return () => window.clearTimeout(t);
  }, [wiggleInstanceIds]);

  useEffect(() => {
    if (!wiggleDock) return;
    const t = window.setTimeout(() => setWiggleDock(false), 380);
    return () => window.clearTimeout(t);
  }, [wiggleDock]);

  useEffect(() => {
    if (!confetti) return;
    const t = window.setTimeout(() => setConfetti(null), 700);
    return () => window.clearTimeout(t);
  }, [confetti]);

  useEffect(() => {
    if (!mergeBurst) return;
    const t = window.setTimeout(() => setMergeBurst(null), 420);
    return () => window.clearTimeout(t);
  }, [mergeBurst]);

  useEffect(() => {
    if (!mismatchMessage) return;
    const t = window.setTimeout(() => setMismatchMessage(null), 3800);
    return () => window.clearTimeout(t);
  }, [mismatchMessage]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      pendingToastRef.current = null;
    };
  }, []);

  const currentChapter = useMemo(
    () =>
      getHighestUnlockedChapter(
        state.discoveredOrganismIds,
        state.unlockedCatalystIds
      ),
    [state.discoveredOrganismIds, state.unlockedCatalystIds]
  );

  const activeQuests = useMemo(() => {
    const done = new Set(state.completedQuestIds);
    return FIELD_QUESTS.filter((q) => !done.has(q.id)).slice(0, 2);
  }, [state.completedQuestIds]);

  const { shimmerOrganismIds, shimmerCatalystIds } = useMemo(() => {
    if (state.consecutiveMisses < 3) {
      return {
        shimmerOrganismIds: new Set<string>(),
        shimmerCatalystIds: new Set<string>(),
      };
    }

    const focusOrgId =
      slot1?.kind === 'organism' ? slot1.itemId : lastMissOrganismId;

    if (focusOrgId) {
      const compatible = getCompatibleCatalystIdsForOrganism(
        focusOrgId,
        state.discoveredOrganismIds,
        state.unlockedCatalystIds
      );
      if (compatible.length > 0) {
        return {
          shimmerOrganismIds: new Set<string>([focusOrgId]),
          shimmerCatalystIds: new Set<string>(compatible),
        };
      }
    }

    const fallbackHint = findNextMagnifyingHint(
      state.discoveredOrganismIds,
      state.unlockedCatalystIds
    );
    if (!fallbackHint) {
      return {
        shimmerOrganismIds: new Set<string>(),
        shimmerCatalystIds: new Set<string>(),
      };
    }

    return {
      shimmerOrganismIds: fallbackHint.organismId
        ? new Set<string>([fallbackHint.organismId])
        : new Set<string>(),
      shimmerCatalystIds: fallbackHint.catalystId
        ? new Set<string>([fallbackHint.catalystId])
        : new Set<string>(),
    };
  }, [
    state.consecutiveMisses,
    state.discoveredOrganismIds,
    state.unlockedCatalystIds,
    slot1,
    lastMissOrganismId,
  ]);

  const spawnWorkspaceItem = useCallback(
    (
      itemId: string,
      kind: WorkspaceItemKind,
      xPercent?: number,
      yPercent?: number
    ) => {
      setMismatchMessage(null);
      const prev = stateRef.current;
      playSound('tap', prev.muted);
      const pos = findNonOverlappingPosition(
        xPercent ?? 46,
        yPercent ?? 40,
        prev.workspaceItems
      );
      const nextState: PersistedEvolutionState = {
        ...prev,
        workspaceItems: [
          ...prev.workspaceItems.map((w) => ({ ...w, justCreated: false })),
          {
            instanceId: nextInstanceId(kind),
            itemId,
            kind,
            xPercent: pos.xPercent,
            yPercent: pos.yPercent,
          },
        ],
      };
      stateRef.current = nextState;
      setState(nextState);
    },
    []
  );

  const duplicateWorkspaceItem = useCallback((instanceId: string) => {
    const prev = stateRef.current;
    const source = prev.workspaceItems.find((w) => w.instanceId === instanceId);
    if (!source) return;

    setMismatchMessage(null);
    slot1Ref.current = null;
    setSlot1(null);
    setSlot2(null);
    playSound('tap', prev.muted);

    const seedX =
      source.xPercent > 74 ? source.xPercent - 11 : source.xPercent + 11;
    const seedY =
      source.yPercent > 64 ? source.yPercent - 7 : source.yPercent + 6;
    const pos = findNonOverlappingPosition(seedX, seedY, prev.workspaceItems);

    const nextState: PersistedEvolutionState = {
      ...prev,
      workspaceItems: [
        ...prev.workspaceItems.map((w) => ({ ...w, justCreated: false })),
        {
          instanceId: nextInstanceId(source.kind),
          itemId: source.itemId,
          kind: source.kind,
          xPercent: pos.xPercent,
          yPercent: pos.yPercent,
          justCreated: true,
        },
      ],
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const moveWorkspaceItem = useCallback(
    (instanceId: string, xPercent: number, yPercent: number) => {
      const clampedX = Math.max(8, Math.min(92, xPercent));
      const clampedY = Math.max(12, Math.min(82, yPercent));
      const prev = stateRef.current;
      const nextState: PersistedEvolutionState = {
        ...prev,
        workspaceItems: prev.workspaceItems.map((item) =>
          item.instanceId === instanceId
            ? { ...item, xPercent: clampedX, yPercent: clampedY, justCreated: false }
            : item
        ),
      };
      stateRef.current = nextState;
      setState(nextState);
    },
    []
  );

  const removeWorkspaceItem = useCallback((instanceId: string) => {
    const prev = stateRef.current;
    const nextState: PersistedEvolutionState = {
      ...prev,
      workspaceItems: prev.workspaceItems.filter(
        (item) => item.instanceId !== instanceId
      ),
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const cleanUpBoard = useCallback(() => {
    setMismatchMessage(null);
    slot1Ref.current = null;
    setSlot1(null);
    setSlot2(null);
    const prev = stateRef.current;
    playSound('tap', prev.muted);
    const nextState: PersistedEvolutionState = {
      ...prev,
      workspaceItems: [],
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const restoreStarters = useCallback(() => {
    setMismatchMessage(null);
    const prev = stateRef.current;
    playSound('tap', prev.muted);
    const cleaned = prev.workspaceItems.map((w) => ({ ...w, justCreated: false }));
    const cellPos = findNonOverlappingPosition(32, 42, cleaned);
    const cellItem: WorkspaceItem = {
      instanceId: nextInstanceId('organism'),
      itemId: 'single-cell',
      kind: 'organism',
      xPercent: cellPos.xPercent,
      yPercent: cellPos.yPercent,
    };
    const oceanPos = findNonOverlappingPosition(64, 42, [...cleaned, cellItem]);
    const oceanItem: WorkspaceItem = {
      instanceId: nextInstanceId('catalyst'),
      itemId: 'warm-ocean',
      kind: 'catalyst',
      xPercent: oceanPos.xPercent,
      yPercent: oceanPos.yPercent,
    };
    const nextState: PersistedEvolutionState = {
      ...prev,
      workspaceItems: [...cleaned, cellItem, oceanItem],
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const combineAny = useCallback(
    (
      idA: string,
      kindA: WorkspaceItemKind,
      idB: string,
      kindB: WorkspaceItemKind,
      options?: {
        spawnX?: number;
        spawnY?: number;
        consumeInstanceIds?: string[];
        keepSlot1?: boolean;
      }
    ): boolean => {
      const currentState = stateRef.current;
      const match = tryCombineAny(idA, kindA, idB, kindB);

      if (!match) {
        if (options?.consumeInstanceIds?.length) {
          setWiggleInstanceIds([...options.consumeInstanceIds]);
        } else {
          setWiggleDock(true);
        }
        setSlot2(null);
        if (!options?.keepSlot1) {
          slot1Ref.current = null;
          setSlot1(null);
        }
        if (kindA === 'organism') {
          setLastMissOrganismId(idA);
        } else if (kindB === 'organism') {
          setLastMissOrganismId(idB);
        }
        playSound('mismatch', currentState.muted);
        setMismatchMessage(
          getMismatchFeedbackAny(
            idA,
            kindA,
            idB,
            kindB,
            currentState.discoveredOrganismIds
          )
        );
        const nextState: PersistedEvolutionState = {
          ...currentState,
          consecutiveMisses: currentState.consecutiveMisses + 1,
        };
        stateRef.current = nextState;
        setState(nextState);
        return false;
      }

      const nextRecipes = currentState.completedRecipeIds.includes(match.recipeId)
        ? currentState.completedRecipeIds
        : [...currentState.completedRecipeIds, match.recipeId];

      let isNew = false;
      let nextDiscovered = currentState.discoveredOrganismIds;
      let nextCatalysts = currentState.unlockedCatalystIds;

      if (match.resultKind === 'organism') {
        isNew = !currentState.discoveredOrganismIds.includes(match.organism.id);
        if (isNew) {
          nextDiscovered = [...currentState.discoveredOrganismIds, match.organism.id];
        }
      } else {
        isNew = !currentState.unlockedCatalystIds.includes(match.catalyst.id);
        if (isNew) {
          nextCatalysts = [...currentState.unlockedCatalystIds, match.catalyst.id];
        }
      }

      const newlyUnlockedCatalysts = getChapterCatalystsToUnlock(
        nextDiscovered,
        nextCatalysts
      );
      nextCatalysts = [...nextCatalysts, ...newlyUnlockedCatalysts];

      const prevQuests = new Set(currentState.completedQuestIds);
      const newlyCompletedQuestTitles: string[] = [];
      let questSparks = 0;

      for (const quest of FIELD_QUESTS) {
        if (prevQuests.has(quest.id)) continue;
        if (quest.targetOrganismIds.every((id) => nextDiscovered.includes(id))) {
          prevQuests.add(quest.id);
          newlyCompletedQuestTitles.push(quest.title);
          questSparks += quest.sparkReward;
        }
      }

      let unlockedChapterNotice: string | undefined;
      if (newlyUnlockedCatalysts.includes('shallow-swamp')) {
        unlockedChapterNotice = 'Chapter 2 Unlocked: Shallow Swamp is ready!';
      } else if (newlyUnlockedCatalysts.includes('asteroid-strike')) {
        unlockedChapterNotice = 'Chapter 3 Unlocked: Asteroid Strike (66 Ma) arrived!';
      } else if (newlyUnlockedCatalysts.includes('savanna-upright')) {
        unlockedChapterNotice = 'Chapter 4 Unlocked: Modern Marvels & Deep Branches!';
      } else if (
        match.resultKind === 'organism' &&
        match.organism.id === 'sea-sponge' &&
        newlyUnlockedCatalysts.length > 0
      ) {
        unlockedChapterNotice = 'Chapter 1 Catalysts Unlocked!';
      }

      const labelOf = (itemId: string, kind: WorkspaceItemKind) =>
        kind === 'organism'
          ? ORGANISM_BY_ID.get(itemId)?.explorer.name ?? itemId
          : CATALYST_BY_ID.get(itemId)?.name ?? itemId;
      const formulaLabel = `${labelOf(idA, kindA)} + ${labelOf(idB, kindB)}`;

      const toast: DiscoveryToast =
        match.resultKind === 'organism'
          ? {
              resultKind: 'organism',
              organism: match.organism,
              formulaLabel,
              isNew,
              completedQuests: newlyCompletedQuestTitles,
              unlockedChapterNotice,
            }
          : {
              resultKind: 'catalyst',
              catalyst: match.catalyst,
              formulaLabel,
              isNew,
              completedQuests: newlyCompletedQuestTitles,
              unlockedChapterNotice,
            };

      const consumeSet = new Set(options?.consumeInstanceIds ?? []);
      const filteredWorkspace = currentState.workspaceItems
        .filter((item) => !consumeSet.has(item.instanceId))
        .map((item) => ({ ...item, justCreated: false }));

      const spawnPos = findNonOverlappingPosition(
        options?.spawnX ?? 50,
        options?.spawnY ?? 44,
        filteredWorkspace
      );

      const spawned: WorkspaceItem = {
        instanceId: nextInstanceId(match.resultKind),
        itemId:
          match.resultKind === 'organism'
            ? match.organism.id
            : match.catalyst.id,
        kind: match.resultKind,
        xPercent: spawnPos.xPercent,
        yPercent: spawnPos.yPercent,
        justCreated: true,
      };

      const nextState: PersistedEvolutionState = {
        ...currentState,
        discoveredOrganismIds: nextDiscovered,
        unlockedCatalystIds: nextCatalysts,
        completedRecipeIds: nextRecipes,
        completedQuestIds: Array.from(prevQuests),
        workspaceItems: [...filteredWorkspace, spawned],
        sparks: currentState.sparks + (isNew ? 1 : 0) + questSparks,
        consecutiveMisses: 0,
      };

      // Clear/flush any in-flight toast timer safely so fast combines never lose an isNew celebration (e.g. 36th species)
      let flushedNewToast = false;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
        if (pendingToastRef.current?.isNew) {
          setDiscoveryToast(pendingToastRef.current);
          playSound('win', currentState.muted);
          flushedNewToast = true;
        }
        pendingToastRef.current = null;
      }

      // Immediate t=0 effects
      setMismatchMessage(null);
      activeHintRef.current = null;
      setActiveHint(null);
      setLastMissOrganismId(null);
      setSlot2(null);
      if (!options?.keepSlot1) {
        slot1Ref.current = null;
        setSlot1(null);
      }

      playSound('merge', currentState.muted);

      confettiCounter += 1;
      const burstId = confettiCounter;
      setConfetti({
        id: burstId,
        xPercent: spawnPos.xPercent,
        yPercent: spawnPos.yPercent,
      });
      setMergeBurst({
        id: burstId,
        xPercent: spawnPos.xPercent,
        yPercent: spawnPos.yPercent,
      });

      stateRef.current = nextState;
      setState(nextState);

      if (!(flushedNewToast && !toast.isNew)) {
        pendingToastRef.current = toast;
        toastTimerRef.current = window.setTimeout(() => {
          toastTimerRef.current = null;
          const pending = pendingToastRef.current;
          pendingToastRef.current = null;
          if (pending) {
            setDiscoveryToast(pending);
            playSound(pending.isNew ? 'win' : 'unlock', mutedRef.current);
          }
        }, MERGE_BURST_MS);
      }

      return true;
    },
    []
  );

  const selectForDock = useCallback(
    (itemId: string, kind: WorkspaceItemKind) => {
      setMismatchMessage(null);
      const currentSlot1 = slot1Ref.current;
      if (!currentSlot1) {
        playSound('tap', stateRef.current.muted);
        const nextSlot: DockSlotSelection = { itemId, kind };
        slot1Ref.current = nextSlot;
        setSlot1(nextSlot);
      } else {
        combineAny(currentSlot1.itemId, currentSlot1.kind, itemId, kind, {
          keepSlot1: pinSlot1,
        });
      }
    },
    [pinSlot1, combineAny]
  );

  const clearSlot1 = useCallback(() => {
    slot1Ref.current = null;
    setSlot1(null);
  }, []);

  const clearSlot2 = useCallback(() => {
    setSlot2(null);
  }, []);

  const togglePinSlot1 = useCallback(() => {
    setPinSlot1((prev) => !prev);
  }, []);

  const useHintSpark = useCallback(() => {
    const current = stateRef.current;
    if (activeHintRef.current) {
      playSound('tap', current.muted);
      return;
    }
    if (current.sparks <= 0) {
      setMismatchMessage(
        'Discover more branches or complete a Field Quest for more Sparks!'
      );
      return;
    }
    const nextHint = findNextMagnifyingHint(
      current.discoveredOrganismIds,
      current.unlockedCatalystIds
    );
    if (!nextHint) {
      setMismatchMessage(
        'Incredible! You have discovered every single species in the journal!'
      );
      return;
    }
    playSound('unlock', current.muted);
    setMismatchMessage(null);
    const hint: ActiveHint = {
      organismId: nextHint.organismId,
      catalystId: nextHint.catalystId,
      riddle: nextHint.riddleHint,
    };
    activeHintRef.current = hint;
    setActiveHint(hint);

    const nextState: PersistedEvolutionState = {
      ...current,
      sparks: Math.max(0, current.sparks - 1),
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const toggleViewMode = useCallback((mode: ViewMode) => {
    const current = stateRef.current;
    playSound('tap', current.muted);
    const nextState: PersistedEvolutionState = {
      ...current,
      viewMode: mode,
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const toggleMute = useCallback(() => {
    const current = stateRef.current;
    const nextMuted = !current.muted;
    if (!nextMuted) playSound('tap', false);
    const nextState: PersistedEvolutionState = {
      ...current,
      muted: nextMuted,
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const resetJournal = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    pendingToastRef.current = null;

    const fresh = createInitialState();
    slot1Ref.current = null;
    setSlot1(null);
    setSlot2(null);
    setPinSlot1(false);
    setLastMissOrganismId(null);
    setDiscoveryToast(null);
    setMismatchMessage(null);
    setWiggleInstanceIds([]);
    setWiggleDock(false);
    activeHintRef.current = null;
    setActiveHint(null);
    setMergeBurst(null);
    setConfetti(null);
    setShowCompletionModal(false);

    stateRef.current = fresh;
    setState(fresh);
  }, []);

  const dismissToast = useCallback(() => {
    setDiscoveryToast(null);
    const current = stateRef.current;
    if (
      current.discoveredOrganismIds.length === ORGANISMS.length &&
      !current.hasShownCompletionCelebration &&
      !pendingToastRef.current?.isNew
    ) {
      const nextState: PersistedEvolutionState = {
        ...current,
        hasShownCompletionCelebration: true,
      };
      stateRef.current = nextState;
      setState(nextState);
      setShowCompletionModal(true);
      playSound('complete', current.muted);
    }
  }, []);

  const dismissMismatch = useCallback(() => setMismatchMessage(null), []);
  const dismissHint = useCallback(() => {
    activeHintRef.current = null;
    setActiveHint(null);
  }, []);

  const openCompletionModal = useCallback(() => setShowCompletionModal(true), []);
  const closeCompletionModal = useCallback(() => setShowCompletionModal(false), []);

  return {
    state,
    currentChapter,
    activeQuests,
    slot1,
    slot2,
    pinSlot1,
    discoveryToast,
    mismatchMessage,
    wiggleInstanceIds,
    wiggleDock,
    activeHint,
    confetti,
    mergeBurst,
    showCompletionModal,
    shimmerOrganismIds,
    shimmerCatalystIds,
    spawnWorkspaceItem,
    duplicateWorkspaceItem,
    moveWorkspaceItem,
    removeWorkspaceItem,
    cleanUpBoard,
    restoreStarters,
    combineAny,
    selectForDock,
    clearSlot1,
    clearSlot2,
    togglePinSlot1,
    useHintSpark,
    toggleViewMode,
    toggleMute,
    resetJournal,
    dismissToast,
    dismissMismatch,
    dismissHint,
    openCompletionModal,
    closeCompletionModal,
  };
}
