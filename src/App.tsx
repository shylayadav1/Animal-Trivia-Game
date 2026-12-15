import { useCallback, useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimalDiveMode } from './components/AnimalDiveMode';
import { CreatureGroupsMode } from './components/CreatureGroupsMode';
import { StickerbookPage } from './components/StickerbookPage';
import { TopBar } from './components/TopBar';
import { getAllCreatures, getCreatureById } from './data/creatures';
import { GameModeTab, ViewMode } from './types/critter';
import { PuzzleDifficulty } from './utils/puzzleEngine';
import { playSound, SoundKind } from './utils/sound';
import {
  AnimalDivePickRecord,
  completeAnimalDiveInState,
  CritterClashState,
  loadCritterState,
  saveCritterState,
  unlockCreatureInState,
} from './utils/storage';

export function App() {
  const creatures = useMemo(() => getAllCreatures(), []);
  const [appState, setAppState] = useState<CritterClashState>(() =>
    loadCritterState()
  );
  const [activeTab, setActiveTab] = useState<GameModeTab>('animal-dive');
  const [unlockToast, setUnlockToast] = useState<string | null>(null);

  useEffect(() => {
    saveCritterState(appState);
  }, [appState]);

  useEffect(() => {
    if (!unlockToast) return;
    const timer = window.setTimeout(() => setUnlockToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [unlockToast]);

  const handlePlaySound = useCallback(
    (kind: SoundKind) => {
      playSound(kind, appState.muted);
    },
    [appState.muted]
  );

  const handleSelectTab = useCallback(
    (tab: GameModeTab) => {
      playSound('tap', appState.muted);
      setActiveTab(tab);
    },
    [appState.muted]
  );

  const handleToggleViewMode = useCallback(
    (mode: ViewMode) => {
      playSound('tap', appState.muted);
      setAppState((prev) => ({
        ...prev,
        viewMode: mode,
      }));
    },
    [appState.muted]
  );

  const handleToggleMute = useCallback(() => {
    setAppState((prev) => {
      const nextMuted = !prev.muted;
      if (!nextMuted) {
        playSound('tap', false);
      }
      return {
        ...prev,
        muted: nextMuted,
      };
    });
  }, []);

  const handleUnlockCreature = useCallback((creatureId: string) => {
    setAppState((prev) => {
      const { state: nextState, isNew } = unlockCreatureInState(
        prev,
        creatureId
      );
      if (isNew) {
        const found = getCreatureById(creatureId);
        if (found) {
          setUnlockToast(`${found.emoji} ${found.commonName}`);
        }
        playSound('unlock', prev.muted);
      }
      return nextState;
    });
  }, []);

  const handleSaveDailyDive = useCallback(
    (
      dateKey: string,
      picks: Array<AnimalDivePickRecord | null>,
      completed: boolean
    ) => {
      setAppState((prev) => {
        if (completed) {
          return completeAnimalDiveInState(prev, dateKey, picks);
        }
        return {
          ...prev,
          animalDive: {
            ...prev.animalDive,
            dateKey,
            picks: [...picks],
          },
        };
      });
    },
    []
  );

  const handleIncrementBonusDives = useCallback(() => {
    setAppState((prev) => ({
      ...prev,
      animalDive: {
        ...prev.animalDive,
        bonusDivesPlayed: prev.animalDive.bonusDivesPlayed + 1,
      },
    }));
  }, []);

  const handleAdvanceCreatureGroups = useCallback(
    (difficulty: PuzzleDifficulty, nextIndex: number) => {
      setAppState((prev) => ({
        ...prev,
        creatureGroups: {
          ...prev.creatureGroups,
          juniorIndex:
            difficulty === 'junior' ? nextIndex : prev.creatureGroups.juniorIndex,
          masterIndex:
            difficulty === 'master' ? nextIndex : prev.creatureGroups.masterIndex,
        },
      }));
    },
    []
  );

  const handleRecordSolvedPuzzle = useCallback((puzzleId: string) => {
    setAppState((prev) => {
      const prevSolved = prev.creatureGroups.solvedPuzzleIds;
      const nextIds = prevSolved.includes(puzzleId)
        ? prevSolved
        : [...prevSolved, puzzleId];
      return {
        ...prev,
        creatureGroups: {
          ...prev.creatureGroups,
          solvedPuzzleIds: nextIds,
          solvedCount: prev.creatureGroups.solvedCount + 1,
        },
      };
    });
  }, []);

  const unlockedCount = useMemo(() => {
    const validIds = new Set(creatures.map((c) => c.id));
    return appState.unlockedIds.filter((id) => validIds.has(id)).length;
  }, [appState.unlockedIds, creatures]);

  return (
    <div className="min-h-screen bg-white text-[#121212]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        viewMode={appState.viewMode}
        onToggleViewMode={handleToggleViewMode}
        muted={appState.muted}
        onToggleMute={handleToggleMute}
        unlockedCount={unlockedCount}
        totalCount={creatures.length}
      />

      {unlockToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-40 animate-pop rounded-full bg-[#121212] px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#F9DF6D]" />
            Sticker Unlocked: {unlockToast}
          </span>
        </div>
      )}

      <main className="mx-auto max-w-4xl px-3 py-5 sm:px-6 sm:py-8">
        <div hidden={activeTab !== 'animal-dive'}>
          <AnimalDiveMode
            viewMode={appState.viewMode}
            diveSave={appState.animalDive}
            onSaveDailyDive={handleSaveDailyDive}
            onIncrementBonusDives={handleIncrementBonusDives}
            onUnlockCreature={handleUnlockCreature}
            onPlaySound={handlePlaySound}
          />
        </div>

        <div hidden={activeTab !== 'creature-groups'}>
          <CreatureGroupsMode
            viewMode={appState.viewMode}
            onUnlockCreature={handleUnlockCreature}
            onPlaySound={handlePlaySound}
            savedProgress={appState.creatureGroups}
            onAdvancePuzzle={handleAdvanceCreatureGroups}
            onRecordSolvedPuzzle={handleRecordSolvedPuzzle}
          />
        </div>

        {activeTab === 'stickerbook' && (
          <StickerbookPage
            creatures={creatures}
            unlockedIds={appState.unlockedIds}
            viewMode={appState.viewMode}
            onPlaySound={handlePlaySound}
          />
        )}
      </main>
    </div>
  );
}

export default App;
