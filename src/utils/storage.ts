import { GameModeTab, ViewMode } from '../types/critter';
import { getLocalDateKey, getPreviousDateKey } from './triviaEngine';

export const STORAGE_KEY = 'critter_clash_v1';

export const STARTER_UNLOCKED_IDS = [
  'meerkat',
  'viceroy-butterfly',
  'cleaner-wrasse',
];

export type TrackedModeKey = Exclude<
  GameModeTab,
  'stickerbook' | 'daily-trivia' | 'animal-dive'
>;

export interface ModeScoreStats {
  played: number;
  won: number;
  currentStreak: number;
  bestStreak: number;
}

export interface DailyTriviaSaveState {
  dateKey: string;
  selectedChoiceIds: Array<string | null>;
  completed: boolean;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  bonusRoundsPlayed: number;
}

export interface CreatureGroupsProgress {
  juniorIndex: number;
  masterIndex: number;
  solvedPuzzleIds: string[];
  solvedCount: number;
}

export interface PromptFeedback {
  vote: 'up' | 'down';
  reason?: string;
}

export interface AnimalDivePickRecord {
  creatureId: string | null;
  depthMeters: number;
}

export interface AnimalDiveSaveState {
  dateKey: string;
  picks: Array<AnimalDivePickRecord | null>;
  completed: boolean;
  bestDepthMeters: number;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  bonusDivesPlayed: number;
}

export interface CritterClashState {
  viewMode: ViewMode;
  muted: boolean;
  unlockedIds: string[];
  scores: Record<TrackedModeKey, ModeScoreStats>;
  dailyTrivia: DailyTriviaSaveState;
  animalDive: AnimalDiveSaveState;
  creatureGroups: CreatureGroupsProgress;
  promptRatings: Record<string, PromptFeedback>;
}

const DEFAULT_MODE_STATS: ModeScoreStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export function createDefaultDailyTriviaState(
  dateKey: string = getLocalDateKey()
): DailyTriviaSaveState {
  return {
    dateKey,
    selectedChoiceIds: [null, null, null, null, null],
    completed: false,
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    bonusRoundsPlayed: 0,
  };
}

export function createDefaultCreatureGroupsProgress(): CreatureGroupsProgress {
  return {
    juniorIndex: 0,
    masterIndex: 0,
    solvedPuzzleIds: [],
    solvedCount: 0,
  };
}

export function createDefaultAnimalDiveState(
  dateKey: string = getLocalDateKey()
): AnimalDiveSaveState {
  return {
    dateKey,
    picks: [null, null, null, null, null],
    completed: false,
    bestDepthMeters: 0,
    streak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    bonusDivesPlayed: 0,
  };
}

export function createDefaultState(
  dateKey: string = getLocalDateKey()
): CritterClashState {
  return {
    viewMode: 'explorer',
    muted: false,
    unlockedIds: [...STARTER_UNLOCKED_IDS],
    scores: {
      'squad-clash': { ...DEFAULT_MODE_STATS },
      'mystery-animal': { ...DEFAULT_MODE_STATS },
      'creature-groups': { ...DEFAULT_MODE_STATS },
    },
    dailyTrivia: createDefaultDailyTriviaState(dateKey),
    animalDive: createDefaultAnimalDiveState(dateKey),
    creatureGroups: createDefaultCreatureGroupsProgress(),
    promptRatings: {},
  };
}

function sanitizeModeStats(raw: unknown): ModeScoreStats {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_MODE_STATS };
  const obj = raw as Partial<ModeScoreStats>;
  return {
    played: typeof obj.played === 'number' && obj.played >= 0 ? obj.played : 0,
    won: typeof obj.won === 'number' && obj.won >= 0 ? obj.won : 0,
    currentStreak:
      typeof obj.currentStreak === 'number' && obj.currentStreak >= 0
        ? obj.currentStreak
        : 0,
    bestStreak:
      typeof obj.bestStreak === 'number' && obj.bestStreak >= 0
        ? obj.bestStreak
        : 0,
  };
}

function sanitizeDailyTrivia(
  raw: unknown,
  todayKey: string
): DailyTriviaSaveState {
  const fallback = createDefaultDailyTriviaState(todayKey);
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<DailyTriviaSaveState>;

  const streak =
    typeof obj.streak === 'number' && obj.streak >= 0 ? obj.streak : 0;
  const bestStreak =
    typeof obj.bestStreak === 'number' && obj.bestStreak >= 0
      ? obj.bestStreak
      : 0;
  const lastCompletedDate =
    typeof obj.lastCompletedDate === 'string' ? obj.lastCompletedDate : null;
  const bonusRoundsPlayed =
    typeof obj.bonusRoundsPlayed === 'number' && obj.bonusRoundsPlayed >= 0
      ? obj.bonusRoundsPlayed
      : 0;

  // If saved date is from a previous day, start today's round fresh while preserving streak
  if (obj.dateKey !== todayKey) {
    const yesterdayKey = getPreviousDateKey(todayKey);
    const activeStreak =
      lastCompletedDate === yesterdayKey || lastCompletedDate === todayKey
        ? streak
        : 0;
    return {
      dateKey: todayKey,
      selectedChoiceIds: [null, null, null, null, null],
      completed: false,
      streak: activeStreak,
      bestStreak,
      lastCompletedDate,
      bonusRoundsPlayed,
    };
  }

  const choices = Array.isArray(obj.selectedChoiceIds)
    ? Array.from({ length: 5 }, (_, idx) => {
        const val = obj.selectedChoiceIds?.[idx];
        return typeof val === 'string' ? val : null;
      })
    : fallback.selectedChoiceIds;

  return {
    dateKey: todayKey,
    selectedChoiceIds: choices,
    completed: Boolean(obj.completed),
    streak,
    bestStreak,
    lastCompletedDate,
    bonusRoundsPlayed,
  };
}

function sanitizeCreatureGroups(raw: unknown): CreatureGroupsProgress {
  const fallback = createDefaultCreatureGroupsProgress();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<CreatureGroupsProgress>;
  return {
    juniorIndex:
      typeof obj.juniorIndex === 'number' && obj.juniorIndex >= 0
        ? obj.juniorIndex
        : 0,
    masterIndex:
      typeof obj.masterIndex === 'number' && obj.masterIndex >= 0
        ? obj.masterIndex
        : 0,
    solvedPuzzleIds: Array.isArray(obj.solvedPuzzleIds)
      ? Array.from(
          new Set(
            obj.solvedPuzzleIds.filter((id): id is string => typeof id === 'string')
          )
        )
      : [],
    solvedCount:
      typeof obj.solvedCount === 'number' && obj.solvedCount >= 0
        ? obj.solvedCount
        : 0,
  };
}

function sanitizeAnimalDive(
  raw: unknown,
  todayKey: string
): AnimalDiveSaveState {
  const fallback = createDefaultAnimalDiveState(todayKey);
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<AnimalDiveSaveState>;

  const streak =
    typeof obj.streak === 'number' && obj.streak >= 0 ? obj.streak : 0;
  const bestStreak =
    typeof obj.bestStreak === 'number' && obj.bestStreak >= 0
      ? obj.bestStreak
      : 0;
  const bestDepthMeters =
    typeof obj.bestDepthMeters === 'number' && obj.bestDepthMeters >= 0
      ? obj.bestDepthMeters
      : 0;
  const lastCompletedDate =
    typeof obj.lastCompletedDate === 'string' ? obj.lastCompletedDate : null;
  const bonusDivesPlayed =
    typeof obj.bonusDivesPlayed === 'number' && obj.bonusDivesPlayed >= 0
      ? obj.bonusDivesPlayed
      : 0;

  if (obj.dateKey !== todayKey) {
    const yesterdayKey = getPreviousDateKey(todayKey);
    const activeStreak =
      lastCompletedDate === yesterdayKey || lastCompletedDate === todayKey
        ? streak
        : 0;
    return {
      dateKey: todayKey,
      picks: [null, null, null, null, null],
      completed: false,
      bestDepthMeters,
      streak: activeStreak,
      bestStreak,
      lastCompletedDate,
      bonusDivesPlayed,
    };
  }

  const picks = Array.isArray(obj.picks)
    ? Array.from({ length: 5 }, (_, idx) => {
        const entry = obj.picks?.[idx];
        if (!entry || typeof entry !== 'object') return null;
        const rec = entry as Partial<AnimalDivePickRecord>;
        return {
          creatureId: typeof rec.creatureId === 'string' ? rec.creatureId : null,
          depthMeters:
            typeof rec.depthMeters === 'number' && rec.depthMeters >= 0
              ? rec.depthMeters
              : 0,
        };
      })
    : fallback.picks;

  return {
    dateKey: todayKey,
    picks,
    completed: Boolean(obj.completed),
    bestDepthMeters,
    streak,
    bestStreak,
    lastCompletedDate,
    bonusDivesPlayed,
  };
}

function sanitizePromptRatings(raw: unknown): Record<string, PromptFeedback> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, PromptFeedback> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const obj = val as Partial<PromptFeedback>;
    if (obj.vote === 'up' || obj.vote === 'down') {
      result[key] =
        typeof obj.reason === 'string'
          ? { vote: obj.vote, reason: obj.reason }
          : { vote: obj.vote };
    }
  }
  return result;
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

export function loadCritterState(
  todayKey: string = getLocalDateKey()
): CritterClashState {
  const fallback = createDefaultState(todayKey);
  try {
    const storage = getStorage();
    if (!storage || typeof storage.getItem !== 'function') return fallback;
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<CritterClashState>;
    const viewMode: ViewMode =
      parsed.viewMode === 'scientist' ? 'scientist' : 'explorer';
    const muted = Boolean(parsed.muted);
    const unlockedIds = Array.isArray(parsed.unlockedIds)
      ? Array.from(
          new Set(
            parsed.unlockedIds.filter((id): id is string => typeof id === 'string')
          )
        )
      : fallback.unlockedIds;

    const rawScores = (parsed.scores ?? {}) as Partial<
      Record<TrackedModeKey, unknown>
    >;

    return {
      viewMode,
      muted,
      unlockedIds,
      scores: {
        'squad-clash': sanitizeModeStats(rawScores['squad-clash']),
        'mystery-animal': sanitizeModeStats(rawScores['mystery-animal']),
        'creature-groups': sanitizeModeStats(rawScores['creature-groups']),
      },
      dailyTrivia: sanitizeDailyTrivia(parsed.dailyTrivia, todayKey),
      animalDive: sanitizeAnimalDive(parsed.animalDive, todayKey),
      creatureGroups: sanitizeCreatureGroups(parsed.creatureGroups),
      promptRatings: sanitizePromptRatings(parsed.promptRatings),
    };
  } catch {
    return fallback;
  }
}

export function saveCritterState(state: CritterClashState): void {
  try {
    const storage = getStorage();
    if (!storage || typeof storage.setItem !== 'function') return;
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function unlockCreatureInState(
  state: CritterClashState,
  creatureId: string
): { state: CritterClashState; isNew: boolean } {
  if (!creatureId || state.unlockedIds.includes(creatureId)) {
    return { state, isNew: false };
  }
  return {
    isNew: true,
    state: {
      ...state,
      unlockedIds: [...state.unlockedIds, creatureId],
    },
  };
}

export function recordModeOutcome(
  state: CritterClashState,
  mode: TrackedModeKey,
  won: boolean
): CritterClashState {
  const prev = state.scores[mode] ?? DEFAULT_MODE_STATS;
  const nextStreak = won ? prev.currentStreak + 1 : 0;
  return {
    ...state,
    scores: {
      ...state.scores,
      [mode]: {
        played: prev.played + 1,
        won: prev.won + (won ? 1 : 0),
        currentStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      },
    },
  };
}

export function completeAnimalDiveInState(
  state: CritterClashState,
  dateKey: string,
  picks: Array<AnimalDivePickRecord | null>
): CritterClashState {
  const prev = state.animalDive;
  const totalDepth = picks.reduce(
    (sum, p) => sum + (p?.depthMeters ?? 0),
    0
  );
  if (prev.lastCompletedDate === dateKey && prev.completed) {
    return state;
  }
  const yesterdayKey = getPreviousDateKey(dateKey);
  const nextStreak =
    prev.lastCompletedDate === yesterdayKey ? prev.streak + 1 : 1;

  return {
    ...state,
    animalDive: {
      ...prev,
      dateKey,
      picks: [...picks],
      completed: true,
      bestDepthMeters: Math.max(prev.bestDepthMeters, totalDepth),
      streak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      lastCompletedDate: dateKey,
    },
  };
}

export function completeDailyTriviaInState(
  state: CritterClashState,
  dateKey: string,
  selectedChoiceIds: Array<string | null>
): CritterClashState {
  const prev = state.dailyTrivia;
  if (prev.lastCompletedDate === dateKey && prev.completed) {
    return state;
  }
  const yesterdayKey = getPreviousDateKey(dateKey);
  const nextStreak =
    prev.lastCompletedDate === yesterdayKey ? prev.streak + 1 : 1;

  return {
    ...state,
    dailyTrivia: {
      ...prev,
      dateKey,
      selectedChoiceIds: [...selectedChoiceIds],
      completed: true,
      streak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      lastCompletedDate: dateKey,
    },
  };
}
