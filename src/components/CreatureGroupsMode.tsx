import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  Infinity as InfinityIcon,
  Info,
  Lightbulb,
  RotateCcw,
  X,
} from 'lucide-react';
import { getAllCreatures } from '../data/creatures';
import { Creature, ViewMode } from '../types/critter';
import {
  CreatureGroupCategory,
  CreatureGroupsPuzzle,
  evaluateGroupGuess,
  getAvailableCreatureGroupPuzzles,
  GroupTierColor,
  PuzzleDifficulty,
} from '../utils/puzzleEngine';
import { CreatureGroupsProgress } from '../utils/storage';

export interface CreatureGroupsModeProps {
  viewMode: ViewMode;
  onUnlockCreature: (id: string) => void;
  onPlaySound: (kind: 'tap' | 'win' | 'hit' | 'unlock') => void;
  savedProgress?: CreatureGroupsProgress;
  onAdvancePuzzle?: (difficulty: PuzzleDifficulty, nextIndex: number) => void;
  onRecordSolvedPuzzle?: (puzzleId: string) => void;
}

const NYT_TIER_STYLES: Record<GroupTierColor, string> = {
  yellow: 'bg-[#F9DF6D] text-[#121212]',
  green: 'bg-[#A0C35A] text-[#121212]',
  blue: 'bg-[#B0C4EF] text-[#121212]',
  purple: 'bg-[#BA81C5] text-[#121212]',
};

function getThemeBroadLabel(categoryId: string): string {
  if (
    [
      'furry-mammals',
      'feathered-birds',
      'scaly-reptiles',
      'awesome-amphibians',
      'sea-creatures',
      'creepy-crawly-bugs',
    ].includes(categoryId)
  ) {
    return 'Animal Type';
  }
  if (
    [
      'ocean-swimmers',
      'jungle-explorers',
      'desert-adapters',
      'arctic-crew',
      'forest-dwellers',
      'savanna-squad',
    ].includes(categoryId)
  ) {
    return 'Habitat';
  }
  if (
    ['awesome-herbivores', 'fierce-carnivores', 'eat-it-all-omnivores'].includes(
      categoryId
    )
  ) {
    return 'Diet';
  }
  if (
    [
      'tiny-critters',
      'small-sidekicks',
      'medium-contenders',
      'large-legends',
      'giant-titans',
    ].includes(categoryId)
  ) {
    return 'Size';
  }
  if (['apex-strikers', 'armor-shields'].includes(categoryId)) {
    return 'Battle Stats';
  }
  return 'Superpower';
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CreatureGroupsMode({
  viewMode,
  onUnlockCreature,
  onPlaySound,
  savedProgress,
  onAdvancePuzzle,
  onRecordSolvedPuzzle,
}: CreatureGroupsModeProps) {
  const allCreatures = useMemo(() => getAllCreatures(), []);

  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>('junior');
  const [localIndices, setLocalIndices] = useState<Record<PuzzleDifficulty, number>>({
    junior: savedProgress?.juniorIndex ?? 0,
    master: savedProgress?.masterIndex ?? 0,
  });

  const puzzleIndices = savedProgress
    ? { junior: savedProgress.juniorIndex, master: savedProgress.masterIndex }
    : localIndices;

  const availablePuzzles = useMemo(
    () => getAvailableCreatureGroupPuzzles(difficulty, allCreatures),
    [difficulty, allCreatures]
  );

  const currentIndex = puzzleIndices[difficulty];
  const puzzle: CreatureGroupsPuzzle | null =
    availablePuzzles.length > 0
      ? availablePuzzles[
          ((currentIndex % availablePuzzles.length) + availablePuzzles.length) %
            availablePuzzles.length
        ]
      : null;

  const [tileOrderIds, setTileOrderIds] = useState<string[] | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [solvedCategoryIds, setSolvedCategoryIds] = useState<string[]>([]);
  const [triedCombos, setTriedCombos] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [localSolvedCount, setLocalSolvedCount] = useState(0);
  const [relaxedMode, setRelaxedMode] = useState(false);
  const [showCluesOnTiles, setShowCluesOnTiles] = useState(false);
  const [peekCreatureId, setPeekCreatureId] = useState<string | null>(null);
  const [hintTargetCategoryId, setHintTargetCategoryId] = useState<string | null>(null);
  const [hintStage, setHintStage] = useState<0 | 1 | 2 | 3>(0);
  const [shakeGrid, setShakeGrid] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!shakeGrid) return;
    const timer = window.setTimeout(() => setShakeGrid(false), 360);
    return () => window.clearTimeout(timer);
  }, [shakeGrid]);

  const creatureById = useMemo(
    () => new Map(allCreatures.map((c) => [c.id, c])),
    [allCreatures]
  );

  const solvedSet = useMemo(
    () => new Set(solvedCategoryIds),
    [solvedCategoryIds]
  );

  const solvedCategories: CreatureGroupCategory[] = useMemo(() => {
    if (!puzzle) return [];
    return solvedCategoryIds
      .map((id) => puzzle.categories.find((c) => c.id === id))
      .filter((c): c is CreatureGroupCategory => Boolean(c));
  }, [puzzle, solvedCategoryIds]);

  const solvedCreatureIds = useMemo(() => {
    const ids = new Set<string>();
    for (const cat of solvedCategories) {
      cat.creatureIds.forEach((id) => ids.add(id));
    }
    return ids;
  }, [solvedCategories]);

  const remainingTiles: Creature[] = useMemo(() => {
    if (!puzzle) return [];
    const baseTiles = tileOrderIds
      ? tileOrderIds
          .map((id) => puzzle.tiles.find((t) => t.id === id))
          .filter((t): t is Creature => Boolean(t))
      : puzzle.tiles;
    return baseTiles.filter((t) => !solvedCreatureIds.has(t.id));
  }, [puzzle, tileOrderIds, solvedCreatureIds]);

  const activeHintCategory: CreatureGroupCategory | null = useMemo(() => {
    if (!puzzle || hintStage === 0) return null;
    if (hintTargetCategoryId && !solvedSet.has(hintTargetCategoryId)) {
      return puzzle.categories.find((c) => c.id === hintTargetCategoryId) ?? null;
    }
    return puzzle.categories.find((c) => !solvedSet.has(c.id)) ?? null;
  }, [puzzle, hintStage, hintTargetCategoryId, solvedSet]);

  const hintedTileIds = useMemo(() => {
    if (!activeHintCategory || hintStage < 2) return new Set<string>();
    const count = hintStage >= 3 ? activeHintCategory.creatureIds.length : 2;
    return new Set(activeHintCategory.creatureIds.slice(0, count));
  }, [activeHintCategory, hintStage]);

  const peekCreature = peekCreatureId ? creatureById.get(peekCreatureId) ?? null : null;

  const won = Boolean(
    puzzle && solvedCategoryIds.length === puzzle.categories.length
  );
  const lost = Boolean(
    puzzle && !won && !relaxedMode && mistakes >= puzzle.maxMistakes
  );
  const gameOver = won || lost;
  const mistakesRemaining = puzzle ? Math.max(0, puzzle.maxMistakes - mistakes) : 0;

  const revealedRemainingCategories: CreatureGroupCategory[] = useMemo(() => {
    if (!puzzle || !lost) return [];
    return puzzle.categories.filter((c) => !solvedSet.has(c.id));
  }, [puzzle, lost, solvedSet]);

  const puzzleThemeLine = useMemo(() => {
    if (!puzzle) return '';
    const labels = Array.from(
      new Set(puzzle.categories.map((c) => getThemeBroadLabel(c.id)))
    );
    return labels.join(' · ');
  }, [puzzle]);

  const puzzlesSolvedCount = savedProgress?.solvedCount ?? localSolvedCount;
  const alreadySolvedBefore = Boolean(
    puzzle && savedProgress?.solvedPuzzleIds.includes(puzzle.id)
  );

  function resetBoardState() {
    setTileOrderIds(null);
    setSelectedIds([]);
    setSolvedCategoryIds([]);
    setTriedCombos([]);
    setMistakes(0);
    setPeekCreatureId(null);
    setHintTargetCategoryId(null);
    setHintStage(0);
    setShakeGrid(false);
    setToast(null);
  }

  function handleChangeDifficulty(nextDiff: PuzzleDifficulty) {
    if (nextDiff === difficulty) return;
    onPlaySound('tap');
    setDifficulty(nextDiff);
    resetBoardState();
  }

  function handleNewPuzzle() {
    onPlaySound('tap');
    const nextIdx = currentIndex + 1;
    if (onAdvancePuzzle) {
      onAdvancePuzzle(difficulty, nextIdx);
    } else {
      setLocalIndices((prev) => ({
        ...prev,
        [difficulty]: nextIdx,
      }));
    }
    resetBoardState();
  }

  function handleToggleTile(creatureId: string) {
    if (!puzzle || gameOver) return;
    onPlaySound('tap');
    setToast(null);

    setSelectedIds((prev) => {
      if (prev.includes(creatureId)) {
        return prev.filter((id) => id !== creatureId);
      }
      if (prev.length >= puzzle.groupCount) {
        return prev;
      }
      return [...prev, creatureId];
    });
  }

  function handleShuffle() {
    if (!puzzle || gameOver) return;
    onPlaySound('tap');
    setTileOrderIds(shuffleArray(remainingTiles).map((c) => c.id));
  }

  function handleDeselectAll() {
    if (selectedIds.length === 0) return;
    onPlaySound('tap');
    setSelectedIds([]);
  }

  function handleHint() {
    if (!puzzle || gameOver) return;
    onPlaySound('tap');

    let target =
      hintTargetCategoryId && !solvedSet.has(hintTargetCategoryId)
        ? puzzle.categories.find((c) => c.id === hintTargetCategoryId)
        : undefined;

    let nextStage: 1 | 2 | 3;
    if (!target) {
      target = puzzle.categories.find((c) => !solvedSet.has(c.id));
      nextStage = 1;
    } else {
      nextStage = hintStage < 3 ? ((hintStage + 1) as 1 | 2 | 3) : 3;
    }

    if (!target) return;

    setHintTargetCategoryId(target.id);
    setHintStage(nextStage);

    if (nextStage === 3) {
      setSelectedIds([...target.creatureIds]);
    }
  }

  function handleSubmit() {
    if (!puzzle || gameOver) return;
    const evaluation = evaluateGroupGuess(puzzle, selectedIds, solvedCategoryIds);

    if (evaluation.status === 'invalid') {
      setToast(
        viewMode === 'scientist'
          ? evaluation.scientistMessage
          : evaluation.message
      );
      return;
    }

    if (evaluation.status === 'correct' && evaluation.matchedCategory) {
      const cat = evaluation.matchedCategory;
      const nextSolved = [...solvedCategoryIds, cat.id];
      setSolvedCategoryIds(nextSolved);
      setSelectedIds([]);
      cat.creatureIds.forEach((id) => onUnlockCreature(id));

      if (hintTargetCategoryId === cat.id) {
        setHintTargetCategoryId(null);
        setHintStage(0);
      }

      const completedAll = nextSolved.length === puzzle.categories.length;
      if (completedAll) {
        if (onRecordSolvedPuzzle) {
          onRecordSolvedPuzzle(puzzle.id);
        } else {
          setLocalSolvedCount((prev) => prev + 1);
        }
        onPlaySound('win');
        onPlaySound('unlock');
        setToast(
          viewMode === 'scientist'
            ? 'Admirable! All groups solved.'
            : 'Splendid! Puzzle complete!'
        );
      } else {
        onPlaySound('unlock');
        setToast(null);
      }
      return;
    }

    const comboKey = [...selectedIds].sort().join('|');
    if (triedCombos.includes(comboKey)) {
      onPlaySound('tap');
      setToast('Already guessed!');
      return;
    }

    setTriedCombos((prev) => [...prev, comboKey]);
    setShakeGrid(true);

    const nextMistakes = relaxedMode ? mistakes : mistakes + 1;
    if (!relaxedMode) {
      setMistakes(nextMistakes);
    }
    onPlaySound('hit');

    if (!relaxedMode && nextMistakes >= puzzle.maxMistakes) {
      setSelectedIds([]);
      setToast('Next time!');
    } else if (evaluation.status === 'one-away') {
      setToast('One away...');
    } else {
      setToast('Not quite');
    }
  }

  const readyToCheck = Boolean(puzzle && selectedIds.length === puzzle.groupCount);
  const puzzleNumber =
    availablePuzzles.length > 0
      ? (((currentIndex % availablePuzzles.length) + availablePuzzles.length) %
          availablePuzzles.length) +
        1
      : 1;

  return (
    <div className="mx-auto max-w-[624px] space-y-4">
      {/* NYT-Style Centered Game Intro & Difficulty Selector */}
      <section className="flex flex-col items-center gap-2 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
            Creature Groups
          </h1>
          <span className="rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-xs font-semibold text-[#5A594E]">
            #{puzzleNumber} of {availablePuzzles.length}
            {puzzlesSolvedCount > 0 ? ` · ${puzzlesSolvedCount} solved` : ''}
          </span>
          {alreadySolvedBefore && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#A0C35A]/35 px-2 py-0.5 text-[11px] font-bold text-[#121212]">
              <Check className="h-3 w-3" />
              Solved
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-[#5A5A5A]">
          {puzzle
            ? `Create ${puzzle.groupCount === 3 ? 'three' : 'four'} groups of ${
                puzzle.groupCount === 3 ? 'three' : 'four'
              }!`
            : 'Create matching animal groups!'}
        </p>

        {puzzleThemeLine && (
          <p className="text-xs font-medium text-[#767676]">
            Themes in this puzzle: <span className="font-semibold text-[#121212]">{puzzleThemeLine}</span>
          </p>
        )}

        {/* Clean Difficulty Switcher */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          <div
            className="inline-flex rounded-full border border-[#D4D4D4] bg-[#F7F7F5] p-0.5"
            role="group"
            aria-label="Puzzle difficulty"
          >
            <button
              type="button"
              onClick={() => handleChangeDifficulty('junior')}
              aria-pressed={difficulty === 'junior'}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                difficulty === 'junior'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5A5A5A] hover:text-[#121212]'
              }`}
            >
              Easy · Junior (3×3)
            </button>
            <button
              type="button"
              onClick={() => handleChangeDifficulty('master')}
              aria-pressed={difficulty === 'master'}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition cursor-pointer ${
                difficulty === 'master'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5A5A5A] hover:text-[#121212]'
              }`}
            >
              Master (4×4)
            </button>
          </div>

          <button
            type="button"
            onClick={handleNewPuzzle}
            title="New puzzle"
            className="inline-flex items-center gap-1 rounded-full border border-[#D4D4D4] bg-white px-3 py-1 text-xs font-semibold text-[#121212] transition hover:border-[#121212] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>New</span>
          </button>
        </div>
      </section>

      {/* Separate Hint Banner + Toast Pill (never collide!) */}
      {(toast || (activeHintCategory && !gameOver)) && (
        <div className="flex flex-col items-center gap-2">
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="animate-pop rounded-md bg-[#121212] px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm sm:text-sm"
            >
              {toast}
            </div>
          )}

          {activeHintCategory && !gameOver && (
            <div
              role="note"
              className="animate-pop flex flex-wrap items-center justify-center gap-2 rounded-md border border-[#E5C158] bg-[#FFFBEB] px-3.5 py-1.5 text-xs font-semibold text-[#121212]"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#B45309]" />
              <span>
                Hint:{' '}
                <strong className="font-bold">
                  {viewMode === 'scientist'
                    ? activeHintCategory.scientistTitle
                    : activeHintCategory.explorerTitle}
                </strong>
                {hintStage >= 2 && ' (highlighted below)'}
              </span>
              {hintStage < 3 && (
                <button
                  type="button"
                  onClick={handleHint}
                  className="underline decoration-[#121212]/40 underline-offset-2 hover:decoration-[#121212] cursor-pointer"
                >
                  {hintStage === 1 ? 'Show 2' : 'Select all'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {!puzzle ? (
        <div className="rounded-lg border border-[#DFDFDF] bg-[#EFEFE6] p-8 text-center">
          <p className="text-sm font-semibold text-[#121212]">
            Not enough creatures loaded to build a {difficulty} puzzle.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Solved Category Banners */}
          {solvedCategories.length > 0 && (
            <section className="space-y-2" aria-label="Solved categories">
              {solvedCategories.map((cat) => (
                <div
                  key={cat.id}
                  className={`animate-pop flex min-h-[82px] flex-col items-center justify-center rounded-lg px-4 py-3 text-center sm:min-h-[92px] ${
                    NYT_TIER_STYLES[cat.color]
                  }`}
                >
                  <h3 className="text-sm font-extrabold uppercase tracking-wide sm:text-base">
                    {viewMode === 'scientist'
                      ? cat.scientistTitle
                      : cat.explorerTitle}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide sm:text-sm">
                    {cat.creatureIds
                      .map((id) => {
                        const c = creatureById.get(id);
                        return c ? `${c.emoji} ${c.commonName}` : '';
                      })
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  <p className="mt-1 text-[11px] font-medium opacity-80">
                    {viewMode === 'scientist'
                      ? cat.scientistExplanation
                      : cat.explorerExplanation}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Unsolved Tiles Grid */}
          {remainingTiles.length > 0 && !lost && (
            <div
              className={`grid gap-2 ${
                puzzle.gridSize === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
              } ${shakeGrid ? 'animate-shake' : ''}`}
            >
              {remainingTiles.map((creature) => {
                const selected = selectedIds.includes(creature.id);
                const hinted = hintedTileIds.has(creature.id);

                return (
                  <div key={creature.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => handleToggleTile(creature.id)}
                      aria-pressed={selected}
                      className={`nyt-tile flex min-h-[84px] w-full flex-col items-center justify-center rounded-lg px-2 py-2.5 text-center cursor-pointer sm:min-h-[94px] ${
                        selected
                          ? 'bg-[#5A594E] text-white'
                          : hinted
                          ? 'bg-[#EFEFE6] text-[#121212] ring-2 ring-[#E5A93B] ring-inset hover:bg-[#E7E7DC]'
                          : 'bg-[#EFEFE6] text-[#121212] hover:bg-[#E4E4DA]'
                      }`}
                    >
                      <span
                        className="text-2xl leading-none sm:text-3xl"
                        aria-hidden="true"
                      >
                        {creature.emoji}
                      </span>
                      <span className="mt-1.5 text-[11px] font-bold uppercase tracking-wide leading-tight sm:text-[13px]">
                        {creature.commonName}
                      </span>
                      {showCluesOnTiles && (
                        <span
                          className={`mt-1 text-[10px] font-semibold ${
                            selected ? 'text-white/80' : 'text-[#666666]'
                          }`}
                        >
                          {creature.group} · {creature.habitat}
                        </span>
                      )}
                      {!showCluesOnTiles && viewMode === 'scientist' && (
                        <span
                          className={`mt-0.5 text-[10px] italic leading-tight ${
                            selected ? 'text-white/80' : 'text-[#666666]'
                          }`}
                        >
                          {creature.scientist.scientificName}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlaySound('tap');
                        setPeekCreatureId((prev) =>
                          prev === creature.id ? null : creature.id
                        );
                      }}
                      aria-label={`Peek clues for ${creature.commonName}`}
                      title="Animal details"
                      className={`absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full transition cursor-pointer ${
                        selected
                          ? 'text-white/60 hover:bg-white/15 hover:text-white'
                          : 'text-[#8C8C84] opacity-65 hover:bg-black/5 hover:text-[#121212] hover:opacity-100'
                      }`}
                    >
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Missed Categories Reveal on Loss */}
          {lost && revealedRemainingCategories.length > 0 && (
            <section className="space-y-2" aria-label="Remaining categories">
              {revealedRemainingCategories.map((cat) => (
                <div
                  key={cat.id}
                  className={`animate-pop flex min-h-[82px] flex-col items-center justify-center rounded-lg px-4 py-3 text-center sm:min-h-[92px] ${
                    NYT_TIER_STYLES[cat.color]
                  }`}
                >
                  <h3 className="text-sm font-extrabold uppercase tracking-wide sm:text-base">
                    {viewMode === 'scientist'
                      ? cat.scientistTitle
                      : cat.explorerTitle}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide sm:text-sm">
                    {cat.creatureIds
                      .map((id) => {
                        const c = creatureById.get(id);
                        return c ? `${c.emoji} ${c.commonName}` : '';
                      })
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  <p className="mt-1 text-[11px] font-medium opacity-80">
                    {viewMode === 'scientist'
                      ? cat.scientistExplanation
                      : cat.explorerExplanation}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Animal Peek Popover Card */}
          {peekCreature && (
            <div
              role="region"
              aria-label={`Info about ${peekCreature.commonName}`}
              className="animate-pop flex items-start justify-between gap-3 rounded-lg border border-[#DFDFDF] bg-[#FAFAFA] px-4 py-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-2xl leading-none" aria-hidden="true">
                  {peekCreature.emoji}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#121212]">
                    {peekCreature.commonName}
                    {viewMode === 'scientist' && (
                      <span className="ml-1.5 text-xs font-normal italic text-[#5A5A5A]">
                        ({peekCreature.scientist.scientificName})
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-semibold text-[#5A5A5A]">
                    {peekCreature.group} · {peekCreature.habitat} ·{' '}
                    {peekCreature.diet} · {peekCreature.size}
                  </p>
                  <p className="mt-0.5 text-xs text-[#444444]">
                    {peekCreature.funFact}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPeekCreatureId(null)}
                aria-label="Close animal info"
                className="rounded-full p-1 text-[#767676] hover:bg-[#EAEAEA] hover:text-[#121212] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Classic NYT Mistakes Remaining Row */}
          {!gameOver && (
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <span className="text-sm font-medium text-[#121212]">
                Mistakes remaining:
              </span>
              {relaxedMode ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-xs font-semibold text-[#121212]">
                  <InfinityIcon className="h-3.5 w-3.5" />
                  Unlimited
                </span>
              ) : (
                <div
                  className="flex items-center gap-1.5"
                  aria-label={`Mistakes remaining: ${mistakesRemaining} of ${puzzle.maxMistakes}`}
                >
                  {Array.from({ length: puzzle.maxMistakes }).map((_, idx) => {
                    const alive = idx < mistakesRemaining;
                    return (
                      <span
                        key={idx}
                        className={`h-3.5 w-3.5 rounded-full transition-all ${
                          alive ? 'bg-[#5A594E]' : 'bg-[#E2E2E2]'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Classic NYT Pill Controls Row */}
          {!gameOver && (
            <div className="flex flex-col items-center gap-3 pt-1">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="sticker-btn rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  Shuffle
                </button>

                <button
                  type="button"
                  onClick={handleDeselectAll}
                  disabled={selectedIds.length === 0}
                  className="sticker-btn rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:border-[#CFCFCF] disabled:text-[#A3A3A3] cursor-pointer"
                >
                  Deselect all
                </button>

                <button
                  type="button"
                  onClick={handleHint}
                  className="sticker-btn rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
                >
                  Hint
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!readyToCheck}
                  className={`sticker-btn rounded-full border px-6 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    readyToCheck
                      ? 'border-[#121212] bg-[#121212] text-white hover:bg-[#2E2E2E]'
                      : 'border-[#CFCFCF] bg-white text-[#A3A3A3] cursor-not-allowed'
                  }`}
                >
                  Submit
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[#666666]">
                <button
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setShowCluesOnTiles((prev) => !prev);
                  }}
                  aria-pressed={showCluesOnTiles}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition cursor-pointer ${
                    showCluesOnTiles
                      ? 'bg-[#EFEFE6] font-semibold text-[#121212]'
                      : 'hover:text-[#121212]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Show Traits
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setRelaxedMode((prev) => !prev);
                  }}
                  aria-pressed={relaxedMode}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition cursor-pointer ${
                    relaxedMode
                      ? 'bg-[#EFEFE6] font-semibold text-[#121212]'
                      : 'hover:text-[#121212]'
                  }`}
                >
                  <InfinityIcon className="h-3.5 w-3.5" />
                  Unlimited Tries
                </button>
              </div>
            </div>
          )}

          {/* Post-Game NYT Summary CTA */}
          {gameOver && (
            <div className="animate-pop flex flex-col items-center gap-3 pt-4 text-center">
              <p className="font-editorial text-xl font-bold text-[#121212]">
                {won ? 'Admirable! Stickers added to your book.' : 'Better luck next puzzle!'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {lost && (
                  <button
                    type="button"
                    onClick={() => {
                      onPlaySound('tap');
                      setRelaxedMode(true);
                    }}
                    className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
                  >
                    <InfinityIcon className="h-4 w-4" />
                    Keep Trying
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNewPuzzle}
                  className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-[#121212] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2E2E2E] cursor-pointer"
                >
                  <span>Next Puzzle</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
