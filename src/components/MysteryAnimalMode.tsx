import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { getAllCreatures } from '../data/creatures';
import { Creature, ViewMode } from '../types/critter';
import {
  AttributeComparison,
  ComparisonStatus,
  evaluateMysteryGuess,
  filterMysteryCandidates,
  getMysteryHint,
  MAX_MYSTERY_GUESSES,
  MAX_MYSTERY_HINTS,
  MysteryGuessResult,
  pickMysteryTarget,
  SizeComparison,
} from '../utils/puzzleEngine';

export interface MysteryAnimalModeProps {
  viewMode: ViewMode;
  onUnlockCreature: (id: string) => void;
  onPlaySound: (kind: 'tap' | 'win' | 'hit' | 'unlock') => void;
}

function tileClasses(status: ComparisonStatus): string {
  switch (status) {
    case 'match':
      return 'bg-emerald-100 border-emerald-500 text-emerald-950';
    case 'close':
      return 'bg-amber-100 border-amber-500 text-amber-950';
    case 'miss':
      return 'bg-slate-100 border-slate-300 text-slate-700';
  }
}

function StatusPill({ status }: { status: ComparisonStatus }) {
  if (status === 'match') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
        <Check className="h-3 w-3" /> Match
      </span>
    );
  }
  if (status === 'close') {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
        Close
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-300 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-700">
      Miss
    </span>
  );
}

function ComparisonTile({ comparison }: { comparison: AttributeComparison }) {
  return (
    <div
      className={`rounded-2xl border-2 p-2.5 text-center transition-all ${tileClasses(
        comparison.status
      )}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
          {comparison.label}
        </span>
        <StatusPill status={comparison.status} />
      </div>
      <div className="mt-1.5 text-sm font-extrabold leading-tight sm:text-base">
        {comparison.guessValue}
      </div>
      {comparison.status === 'close' && comparison.reason && (
        <div className="mt-1 text-[11px] font-bold text-amber-800">
          {comparison.reason}
        </div>
      )}
    </div>
  );
}

function SizeTile({ comparison }: { comparison: SizeComparison }) {
  return (
    <div
      className={`rounded-2xl border-2 p-2.5 text-center transition-all ${tileClasses(
        comparison.status
      )}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
          {comparison.label}
        </span>
        <StatusPill status={comparison.status} />
      </div>
      <div className="mt-1.5 flex items-center justify-center gap-1 text-sm font-extrabold leading-tight sm:text-base">
        <span>{comparison.guessValue}</span>
        {comparison.direction === 'bigger' && (
          <span
            className="inline-flex items-center gap-0.5 rounded-lg bg-sky-600 px-1.5 py-0.5 text-xs font-extrabold text-white"
            title="Mystery animal is bigger"
          >
            <ArrowUp className="h-3.5 w-3.5" /> Bigger
          </span>
        )}
        {comparison.direction === 'smaller' && (
          <span
            className="inline-flex items-center gap-0.5 rounded-lg bg-purple-600 px-1.5 py-0.5 text-xs font-extrabold text-white"
            title="Mystery animal is smaller"
          >
            <ArrowDown className="h-3.5 w-3.5" /> Smaller
          </span>
        )}
      </div>
      {comparison.status === 'close' && comparison.reason && (
        <div className="mt-1 text-[11px] font-bold text-amber-800">
          {comparison.reason}
        </div>
      )}
    </div>
  );
}

export function MysteryAnimalMode({
  viewMode,
  onUnlockCreature,
  onPlaySound,
}: MysteryAnimalModeProps) {
  const allCreatures = useMemo(() => getAllCreatures(), []);
  const [target, setTarget] = useState<Creature>(() =>
    pickMysteryTarget(allCreatures)
  );
  const [guesses, setGuesses] = useState<MysteryGuessResult[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const guessedIds = useMemo(
    () => new Set(guesses.map((g) => g.guess.id)),
    [guesses]
  );

  const won = guesses.some((g) => g.isCorrect);
  const lost = !won && guesses.length >= MAX_MYSTERY_GUESSES;
  const gameOver = won || lost;

  const candidates = useMemo(
    () =>
      filterMysteryCandidates(query, allCreatures, {
        excludeIds: guessedIds,
        limit: 8,
      }),
    [query, allCreatures, guessedIds]
  );

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, candidates.length]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unlockedHints = useMemo(() => {
    return Array.from({ length: hintsUsed }, (_, idx) =>
      getMysteryHint(target, idx + 1, viewMode)
    );
  }, [hintsUsed, target, viewMode]);

  function handleSelectGuess(creature: Creature) {
    if (gameOver || guessedIds.has(creature.id)) return;
    const result = evaluateMysteryGuess(creature, target);
    const nextGuesses = [...guesses, result];
    setGuesses(nextGuesses);
    setQuery('');
    setDropdownOpen(false);

    if (result.isCorrect) {
      onPlaySound('win');
      onUnlockCreature(target.id);
      onPlaySound('unlock');
    } else if (nextGuesses.length >= MAX_MYSTERY_GUESSES) {
      onPlaySound('hit');
    } else {
      onPlaySound('tap');
    }
  }

  function handleRevealHint() {
    if (gameOver || hintsUsed >= MAX_MYSTERY_HINTS) return;
    onPlaySound('tap');
    setHintsUsed((prev) => Math.min(MAX_MYSTERY_HINTS, prev + 1));
  }

  function handleNewGame() {
    onPlaySound('tap');
    const next = pickMysteryTarget(allCreatures, target.id);
    setTarget(next);
    setGuesses([]);
    setHintsUsed(0);
    setQuery('');
    setDropdownOpen(false);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header Banner */}
      <section className="sticker-card rounded-3xl border-4 border-amber-400 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              <HelpCircle className="h-3.5 w-3.5" />
              Mode 2 · 6-Guess Deduction
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              🔍 Mystery Animal
            </h2>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              {viewMode === 'scientist'
                ? 'Identify the hidden species in 6 guesses using taxonomy, biome, trophic guild, size tier, and game-theory strategy.'
                : 'Guess the secret animal in 6 tries! Green means exact match, Yellow means close, and arrows show Bigger or Smaller.'}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div
              className="flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-slate-50 px-3 py-2"
              aria-label={`Guesses used: ${guesses.length} of ${MAX_MYSTERY_GUESSES}`}
            >
              <span className="mr-1 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Guesses
              </span>
              {Array.from({ length: MAX_MYSTERY_GUESSES }).map((_, idx) => {
                const g = guesses[idx];
                let pipClass = 'bg-slate-200 border-slate-300';
                if (g?.isCorrect) {
                  pipClass = 'bg-emerald-500 border-emerald-600 scale-110';
                } else if (g) {
                  pipClass = 'bg-amber-400 border-amber-500';
                }
                return (
                  <span
                    key={idx}
                    className={`h-4 w-4 rounded-full border-2 transition-all ${pipClass}`}
                  />
                );
              })}
              <span className="ml-1.5 text-sm font-extrabold text-slate-800">
                {guesses.length}/{MAX_MYSTERY_GUESSES}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNewGame}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-800 bg-amber-300 px-4 py-2 text-sm font-extrabold text-slate-900 hover:bg-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              New Mystery Animal
            </button>
          </div>
        </div>

        {/* Color Key */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-amber-200 pt-3 text-xs font-bold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500 bg-emerald-100 px-2.5 py-0.5 text-emerald-900">
            🟩 Exact Match
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500 bg-amber-100 px-2.5 py-0.5 text-amber-900">
            🟨 Close Clue
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-slate-700">
            ⬜ Not a Match
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-sky-900">
            ⬆️⬇️ Size Arrow
          </span>
        </div>
      </section>

      {/* Search + Hint Controls */}
      {!gameOver && (
        <section className="sticker-card rounded-3xl border-4 border-sky-400 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div ref={searchBoxRef} className="relative flex-1">
              <div className="flex items-center rounded-2xl border-3 border-slate-800 bg-sky-50/70 px-3.5 py-2.5 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-200">
                <Search className="mr-2.5 h-5 w-5 shrink-0 text-sky-700" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (!dropdownOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
                      setDropdownOpen(true);
                      return;
                    }
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setHighlightedIdx((prev) =>
                        candidates.length === 0 ? 0 : (prev + 1) % candidates.length
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setHighlightedIdx((prev) =>
                        candidates.length === 0
                          ? 0
                          : (prev - 1 + candidates.length) % candidates.length
                      );
                    } else if (e.key === 'Enter' && candidates[highlightedIdx]) {
                      e.preventDefault();
                      handleSelectGuess(candidates[highlightedIdx]);
                    } else if (e.key === 'Escape') {
                      setDropdownOpen(false);
                    }
                  }}
                  placeholder="Type an animal, group (Bird), or home (Ocean)..."
                  aria-label="Search mystery animal candidates"
                  className="w-full bg-transparent text-base font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setDropdownOpen(true);
                    }}
                    aria-label="Clear search"
                    className="ml-1 rounded-full p-1 text-slate-500 hover:bg-slate-200 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Animal suggestions"
                  className="absolute left-0 right-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border-3 border-slate-800 bg-white p-1.5 shadow-xl"
                >
                  {candidates.length === 0 ? (
                    <div className="px-4 py-3 text-center text-sm font-bold text-slate-500">
                      No matching animals found — try another letter, group, or habitat!
                    </div>
                  ) : (
                    candidates.map((creature, idx) => {
                      const active = idx === highlightedIdx;
                      return (
                        <button
                          key={creature.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => handleSelectGuess(creature)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-100 text-slate-950'
                              : 'hover:bg-slate-100 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl leading-none" aria-hidden="true">
                              {creature.emoji}
                            </span>
                            <div>
                              <div className="text-sm font-extrabold sm:text-base">
                                {creature.commonName}
                              </div>
                              {viewMode === 'scientist' && (
                                <div className="text-xs font-semibold italic text-slate-500">
                                  {creature.scientist.scientificName}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                            {creature.group} · {creature.habitat}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleRevealHint}
              disabled={hintsUsed >= MAX_MYSTERY_HINTS}
              className="sticker-btn inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border-2 border-slate-800 bg-violet-200 px-4 py-3 text-sm font-extrabold text-violet-950 hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Lightbulb className="h-4 w-4 text-violet-800" />
              Give Me a Hint ({hintsUsed}/{MAX_MYSTERY_HINTS})
            </button>
          </div>
        </section>
      )}

      {/* Progressive Hints */}
      {unlockedHints.length > 0 && (
        <section className="space-y-2">
          {unlockedHints.map((hint) => (
            <div
              key={hint.level}
              className="animate-pop flex items-start gap-3 rounded-2xl border-2 border-violet-300 bg-violet-50 px-4 py-3"
            >
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" />
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
                  Hint #{hint.level}: {hint.title}
                </div>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  {hint.activeText}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Post-Game Explorer vs Scientist Reveal Card */}
      {gameOver && (
        <section
          className={`animate-pop sticker-card rounded-3xl border-4 p-5 sm:p-6 ${
            won
              ? 'border-emerald-500 bg-emerald-50'
              : 'border-rose-400 bg-rose-50'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-3 border-slate-800 bg-white text-5xl shadow-sm">
                {target.emoji}
              </div>
              <div>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
                    won
                      ? 'bg-emerald-500 text-white'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {won ? (
                    <>
                      <Trophy className="h-3.5 w-3.5" />
                      Solved in {guesses.length}{' '}
                      {guesses.length === 1 ? 'Guess' : 'Guesses'}! Sticker Unlocked!
                    </>
                  ) : (
                    <>Out of Guesses — Mystery Revealed!</>
                  )}
                </div>
                <h3 className="font-display mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {target.commonName}
                </h3>
                {viewMode === 'scientist' && (
                  <p className="text-sm font-bold italic text-indigo-800">
                    {target.scientist.scientificName} ·{' '}
                    {target.scientist.taxonomicOrderAndFamily}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewGame}
              className="sticker-btn inline-flex items-center gap-2 rounded-2xl border-2 border-slate-800 bg-amber-300 px-5 py-3 text-sm font-extrabold text-slate-900 hover:bg-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Play Another Animal
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-extrabold text-slate-800">
              Group: {target.group}
            </span>
            <span className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-extrabold text-slate-800">
              Home: {target.habitat}
            </span>
            <span className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-extrabold text-slate-800">
              Diet: {target.diet}
            </span>
            <span className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1 text-xs font-extrabold text-slate-800">
              Size: {target.size}
            </span>
            <span className="rounded-xl border-2 border-amber-400 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-950">
              Superpower: {target.superpowerBadge}
            </span>
          </div>

          {viewMode === 'explorer' ? (
            <div className="mt-4 rounded-2xl border-2 border-emerald-300 bg-white p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Explorer Field Note
              </div>
              <p className="mt-1 text-base font-bold text-slate-800">
                {target.funFact}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3 rounded-2xl border-2 border-indigo-300 bg-white p-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Game Theory Concept: {target.scientist.gameTheoryConcept}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {target.scientist.evolutionaryExplanation}
                </p>
              </div>
              <div className="border-t border-indigo-100 pt-2 text-xs font-bold text-slate-500">
                Kid Summary: {target.funFact}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Guess History Board */}
      <section className="space-y-3">
        {guesses.length === 0 ? (
          <div className="rounded-3xl border-3 border-dashed border-slate-300 bg-white/70 p-8 text-center">
            <div className="text-4xl" aria-hidden="true">
              🐾
            </div>
            <p className="mt-2 text-base font-extrabold text-slate-700">
              Pick your first animal above to start gathering clues!
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-500">
              Tip: Try searching by habitat like &ldquo;Ocean&rdquo; or group like
              &ldquo;Mammal&rdquo;.
            </p>
          </div>
        ) : (
          [...guesses]
            .reverse()
            .map((result, revIdx) => {
              const guessNumber = guesses.length - revIdx;
              return (
                <article
                  key={result.guess.id}
                  className={`animate-pop sticker-card rounded-3xl border-3 bg-white p-4 ${
                    result.isCorrect
                      ? 'border-emerald-500 ring-4 ring-emerald-200'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-extrabold text-white">
                        #{guessNumber}
                      </span>
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {result.guess.emoji}
                      </span>
                      <div>
                        <span className="font-display text-lg font-extrabold text-slate-900">
                          {result.guess.commonName}
                        </span>
                        {viewMode === 'scientist' && (
                          <span className="ml-2 text-xs font-semibold italic text-slate-500">
                            ({result.guess.scientist.scientificName})
                          </span>
                        )}
                      </div>
                    </div>
                    {result.isCorrect && (
                      <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-extrabold text-white">
                        🎉 Exact Animal!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    <ComparisonTile comparison={result.group} />
                    <ComparisonTile comparison={result.habitat} />
                    <ComparisonTile comparison={result.diet} />
                    <SizeTile comparison={result.size} />
                    <ComparisonTile comparison={result.superpower} />
                  </div>
                </article>
              );
            })
        )}
      </section>
    </div>
  );
}
