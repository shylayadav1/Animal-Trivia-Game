import { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Eye,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  Waves,
} from 'lucide-react';
import { getAllCreatures, getCreatureById } from '../data/creatures';
import { Creature, ViewMode } from '../types/critter';
import {
  DiveTierInfo,
  evaluateDivePick,
  generateBonusDiveRound,
  generateDailyDiveRound,
  getCreatureRarity,
  getDepthRankLabel,
  RarityTier,
  searchDiveCandidates,
} from '../utils/diveEngine';
import { SoundKind } from '../utils/sound';
import { AnimalDivePickRecord, AnimalDiveSaveState } from '../utils/storage';
import { getLocalDateKey } from '../utils/triviaEngine';

export interface AnimalDiveModeProps {
  viewMode: ViewMode;
  diveSave: AnimalDiveSaveState;
  onSaveDailyDive: (
    dateKey: string,
    picks: Array<AnimalDivePickRecord | null>,
    completed: boolean
  ) => void;
  onIncrementBonusDives: () => void;
  onUnlockCreature: (creatureId: string) => void;
  onPlaySound: (kind: SoundKind) => void;
}

const DIVE_TIMER_SECONDS = 25;

const TIER_BADGE_CLASSES: Record<RarityTier, string> = {
  common: 'bg-[#EFEFE6] text-[#121212] border-[#D4D4D4]',
  uncommon: 'bg-[#B0C4EF] text-[#121212] border-[#7FA1E3]',
  rare: 'bg-[#A0C35A] text-[#121212] border-[#7AA136]',
  krillion: 'bg-[#121212] text-[#F9DF6D] border-[#121212]',
};

export function AnimalDiveMode({
  viewMode,
  diveSave,
  onSaveDailyDive,
  onIncrementBonusDives,
  onUnlockCreature,
  onPlaySound,
}: AnimalDiveModeProps) {
  const allCreatures = useMemo(() => getAllCreatures(), []);
  const todayKey = useMemo(() => getLocalDateKey(), []);

  const dailyRound = useMemo(
    () => generateDailyDiveRound(todayKey, allCreatures),
    [todayKey, allCreatures]
  );

  const [mode, setMode] = useState<'daily' | 'bonus'>('daily');
  const [bonusRoundNum, setBonusRoundNum] = useState(() =>
    Math.max(1, diveSave.bonusDivesPlayed + 1)
  );
  const [bonusPicks, setBonusPicks] = useState<Array<AnimalDivePickRecord | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [promptIndex, setPromptIndex] = useState(() => {
    const firstOpen = diveSave.picks.findIndex((p) => p === null);
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [showingSummary, setShowingSummary] = useState(() =>
    diveSave.completed || diveSave.picks.every((p) => p !== null)
  );

  const [query, setQuery] = useState('');
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(DIVE_TIMER_SECONDS);
  const [copied, setCopied] = useState(false);

  const bonusRound = useMemo(
    () => generateBonusDiveRound(bonusRoundNum, allCreatures),
    [bonusRoundNum, allCreatures]
  );

  const activeRound = mode === 'daily' ? dailyRound : bonusRound;
  const activePicks = mode === 'daily' ? diveSave.picks : bonusPicks;
  const isRoundComplete =
    mode === 'daily'
      ? diveSave.completed || activePicks.every((p) => p !== null)
      : activePicks.every((p) => p !== null);

  const currentPrompt = activeRound.prompts[promptIndex];
  const currentPick = currentPrompt ? activePicks[promptIndex] : null;
  const isPromptLocked = currentPick !== null;

  const totalDepth = useMemo(
    () => activePicks.reduce((sum, p) => sum + (p?.depthMeters ?? 0), 0),
    [activePicks]
  );
  const depthRank = useMemo(() => getDepthRankLabel(totalDepth), [totalDepth]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchDiveCandidates(query, allCreatures, rejectedIds);
  }, [query, allCreatures, rejectedIds]);

  const lockedCreature = currentPick?.creatureId
    ? getCreatureById(currentPick.creatureId) ?? null
    : null;
  const lockedTier: DiveTierInfo | null = lockedCreature
    ? getCreatureRarity(lockedCreature)
    : null;

  // 25s Dive countdown timer (only runs while active prompt is unresolved)
  useEffect(() => {
    if (!timerEnabled || showingSummary || isPromptLocked || !currentPrompt) {
      return;
    }

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerEnabled, showingSummary, isPromptLocked, currentPrompt, promptIndex, mode]);

  // Auto-pass when timer hits 0
  useEffect(() => {
    if (
      timerEnabled &&
      secondsLeft === 0 &&
      !showingSummary &&
      !isPromptLocked &&
      currentPrompt
    ) {
      recordPromptResult(null, 0);
      setFeedbackToast("Time's up! 0m on this dive.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  function recordPromptResult(creatureId: string | null, depthMeters: number) {
    const nextPicks = [...activePicks];
    nextPicks[promptIndex] = { creatureId, depthMeters };
    const finishedNow = nextPicks.every((p) => p !== null);

    if (mode === 'daily') {
      onSaveDailyDive(todayKey, nextPicks, finishedNow);
    } else {
      setBonusPicks(nextPicks);
      if (finishedNow) {
        onIncrementBonusDives();
      }
    }
  }

  function handleTryCreature(creature: Creature) {
    if (!currentPrompt || isPromptLocked) return;

    const result = evaluateDivePick(currentPrompt, creature);
    if (!result.valid) {
      onPlaySound('hit');
      setRejectedIds((prev) =>
        prev.includes(creature.id) ? prev : [...prev, creature.id]
      );
      setFeedbackToast(result.reason);
      return;
    }

    setFeedbackToast(null);
    setQuery('');
    onUnlockCreature(creature.id);
    if (result.tierInfo.tier === 'krillion' || result.tierInfo.tier === 'rare') {
      onPlaySound('win');
    } else {
      onPlaySound('unlock');
    }
    recordPromptResult(creature.id, result.tierInfo.depthMeters);
  }

  function handlePassPrompt() {
    if (!currentPrompt || isPromptLocked) return;
    onPlaySound('tap');
    setFeedbackToast(null);
    setQuery('');
    recordPromptResult(null, 0);
  }

  function handleNextOrSummary() {
    onPlaySound('tap');
    setFeedbackToast(null);
    setRejectedIds([]);
    setQuery('');
    setSecondsLeft(DIVE_TIMER_SECONDS);
    if (promptIndex < activeRound.prompts.length - 1) {
      setPromptIndex((prev) => prev + 1);
    } else {
      setShowingSummary(true);
    }
  }

  function handleJumpToPrompt(idx: number) {
    onPlaySound('tap');
    setShowingSummary(false);
    setFeedbackToast(null);
    setRejectedIds([]);
    setQuery('');
    setSecondsLeft(DIVE_TIMER_SECONDS);
    setPromptIndex(idx);
  }

  function handleStartBonusDive() {
    onPlaySound('tap');
    setCopied(false);
    setShowingSummary(false);
    setFeedbackToast(null);
    setRejectedIds([]);
    setQuery('');
    setSecondsLeft(DIVE_TIMER_SECONDS);
    setBonusRoundNum((prev) => (mode === 'bonus' ? prev + 1 : prev));
    setBonusPicks([null, null, null, null, null]);
    setPromptIndex(0);
    setMode('bonus');
  }

  function handleBackToDaily() {
    onPlaySound('tap');
    setCopied(false);
    setFeedbackToast(null);
    setRejectedIds([]);
    setQuery('');
    setMode('daily');
    setPromptIndex(0);
    setShowingSummary(
      diveSave.completed || diveSave.picks.every((p) => p !== null)
    );
  }

  async function handleCopyShare() {
    onPlaySound('tap');
    const bars = activePicks
      .map((p) => {
        if (!p || !p.creatureId) return '⬜';
        if (p.depthMeters >= 1000) return '🐋';
        if (p.depthMeters >= 750) return '🟦';
        if (p.depthMeters >= 450) return '🟩';
        return '🟨';
      })
      .join('');
    const header =
      mode === 'daily'
        ? `Wildling Animal Dive (${todayKey})`
        : `Wildling Bonus Dive #${bonusRoundNum}`;
    const text = `${header}\n${totalDepth.toLocaleString()}m · ${depthRank}\n${bars}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      {/* Header & Depth Gauge */}
      <section className="flex flex-col items-center gap-2.5 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
            {mode === 'daily' ? 'Animal Dive' : `Bonus Dive #${bonusRoundNum}`}
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#121212] px-3 py-0.5 text-xs font-bold text-[#F9DF6D]">
            <Anchor className="h-3.5 w-3.5" />
            {totalDepth.toLocaleString()}m
          </span>
          {diveSave.streak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-xs font-semibold text-[#121212]">
              <Flame className="h-3.5 w-3.5 text-[#D97706]" />
              {diveSave.streak}d streak
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-[#5A5A5A]">
          Common picks stay shallow. Obscure animals dive{' '}
          <strong className="font-semibold text-[#121212]">One in a Krillion (1,000m)</strong>!
        </p>

        {/* 5-Dive Progress Tabs + Timer Toggle */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Dive stages"
          >
            {activeRound.prompts.map((p, idx) => {
              const pick = activePicks[idx];
              const isCurrent = !showingSummary && idx === promptIndex;

              let pillClass = 'bg-[#EFEFE6] text-[#5A594E] border-transparent';
              if (pick) {
                if (!pick.creatureId) {
                  pillClass = 'bg-[#E5E5E5] text-[#767676] border-transparent';
                } else if (pick.depthMeters >= 1000) {
                  pillClass = 'bg-[#121212] text-[#F9DF6D] border-[#121212]';
                } else if (pick.depthMeters >= 750) {
                  pillClass = 'bg-[#B0C4EF] text-[#121212] border-[#121212]/15';
                } else {
                  pillClass = 'bg-[#A0C35A] text-[#121212] border-[#121212]/15';
                }
              }

              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Dive ${idx + 1}`}
                  onClick={() => handleJumpToPrompt(idx)}
                  className={`flex h-8 min-w-[36px] items-center justify-center rounded-md border px-2 text-xs font-bold transition cursor-pointer ${pillClass} ${
                    isCurrent ? 'ring-2 ring-[#121212] ring-offset-1' : ''
                  }`}
                >
                  {pick?.creatureId ? `${pick.depthMeters}m` : idx + 1}
                </button>
              );
            })}
          </div>

          {!showingSummary && !isPromptLocked && (
            <button
              type="button"
              onClick={() => {
                onPlaySound('tap');
                setTimerEnabled((prev) => !prev);
                setSecondsLeft(DIVE_TIMER_SECONDS);
              }}
              aria-pressed={!timerEnabled}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                timerEnabled
                  ? secondsLeft <= 7
                    ? 'border-[#C62828] bg-[#F5DADA] text-[#C62828]'
                    : 'border-[#D4D4D4] bg-white text-[#121212]'
                  : 'border-[#121212] bg-[#EFEFE6] text-[#121212]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{timerEnabled ? `${secondsLeft}s` : 'Untimed'}</span>
            </button>
          )}

          {isRoundComplete && !showingSummary && (
            <button
              type="button"
              onClick={() => {
                onPlaySound('tap');
                setShowingSummary(true);
              }}
              className="rounded-full border border-[#121212] bg-white px-3 py-1 text-xs font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
            >
              Summary
            </button>
          )}
        </div>
      </section>

      {/* End-of-Dive Summary Screen */}
      {showingSummary && isRoundComplete ? (
        <section
          aria-label="Dive summary"
          className="animate-pop rounded-xl border border-[#DFDFDF] bg-white p-6 space-y-5"
        >
          <div className="flex flex-col items-center gap-1 text-center">
            <Waves className="h-8 w-8 text-[#121212]" />
            <p className="text-xs font-bold uppercase tracking-wider text-[#666666]">
              Final Ocean Depth
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#121212]">
              {totalDepth.toLocaleString()}m · {depthRank}
            </h2>
            <p className="text-xs font-medium text-[#5A5A5A]">
              Best depth: {Math.max(diveSave.bestDepthMeters, totalDepth).toLocaleString()}m
            </p>
          </div>

          <div className="space-y-2">
            {activeRound.prompts.map((p, idx) => {
              const rec = activePicks[idx];
              const picked = rec?.creatureId ? getCreatureById(rec.creatureId) : null;
              const tier = picked ? getCreatureRarity(picked) : null;
              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] px-3.5 py-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#666666]">{p.title}</p>
                    <p className="text-sm font-bold text-[#121212]">
                      {picked ? `${picked.emoji} ${picked.commonName}` : 'Passed (0m)'}
                    </p>
                  </div>
                  {tier ? (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        TIER_BADGE_CLASSES[tier.tier]
                      }`}
                    >
                      +{tier.depthMeters}m · {tier.label}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-xs font-semibold text-[#666666]">
                      0m
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShare}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#4D7C0F]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Share Dive</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onPlaySound('tap');
                setShowingSummary(false);
                setPromptIndex(0);
              }}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#D4D4D4] bg-white px-4 py-2.5 text-sm font-semibold text-[#121212] hover:border-[#121212] cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              <span>Review Dives</span>
            </button>

            <button
              type="button"
              onClick={handleStartBonusDive}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2E2E2E] cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#F9DF6D]" />
              <span>Play Bonus Dive</span>
            </button>

            {mode === 'bonus' && (
              <button
                type="button"
                onClick={handleBackToDaily}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#D4D4D4] bg-white px-4 py-2.5 text-sm font-semibold text-[#5A5A5A] hover:border-[#121212] hover:text-[#121212] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Today&apos;s Dive</span>
              </button>
            )}
          </div>
        </section>
      ) : (
        /* Active Dive Prompt */
        currentPrompt && (
          <section className="space-y-4">
            <div className="rounded-xl border border-[#DFDFDF] bg-white p-5 text-center">
              <span className="inline-block rounded-full bg-[#EFEFE6] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5A594E]">
                Dive {promptIndex + 1} of {activeRound.prompts.length}
              </span>
              <h2 className="font-editorial mt-2.5 text-xl font-bold text-[#121212] sm:text-2xl">
                {viewMode === 'scientist'
                  ? currentPrompt.scientistTitle
                  : currentPrompt.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#666666]">
                {currentPrompt.constraintHint}
              </p>
            </div>

            {feedbackToast && !isPromptLocked && (
              <div className="flex justify-center">
                <div
                  role="status"
                  aria-live="polite"
                  className="animate-pop rounded-md bg-[#121212] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  {feedbackToast}
                </div>
              </div>
            )}

            {!isPromptLocked ? (
              <div className="space-y-3">
                {/* Search Any of the 98 Animals */}
                <div className="relative">
                  <div className="flex items-center rounded-full border border-[#121212] bg-white px-4 py-2.5">
                    <Search className="mr-2.5 h-4 w-4 shrink-0 text-[#5A5A5A]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && searchResults[0]) {
                          e.preventDefault();
                          handleTryCreature(searchResults[0]);
                        }
                      }}
                      placeholder="Type a deep-cut animal from memory (e.g. Bolas Spider)..."
                      aria-label="Search animal for dive"
                      className="w-full bg-transparent text-sm font-medium text-[#121212] placeholder:text-[#8C8C84] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handlePassPrompt}
                      className="ml-2 shrink-0 rounded-full border border-[#D4D4D4] px-3 py-1 text-xs font-semibold text-[#5A5A5A] hover:border-[#121212] hover:text-[#121212] cursor-pointer"
                    >
                      Pass
                    </button>
                  </div>

                  {searchResults.length > 0 && (
                    <div
                      role="listbox"
                      aria-label="Matching animals"
                      className="mt-1.5 divide-y divide-[#F0F0F0] rounded-xl border border-[#DFDFDF] bg-white shadow-md"
                    >
                      {searchResults.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          role="option"
                          aria-selected={false}
                          onClick={() => handleTryCreature(c)}
                          className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-[#EFEFE6] cursor-pointer"
                        >
                          <span className="font-semibold text-[#121212]">
                            {c.emoji} {c.commonName}
                          </span>
                          <span className="text-xs font-medium text-[#666666]">
                            {c.group} · {c.habitat}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Or Tap From 12 Quick-Dive Cards */}
                <div>
                  <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#767676]">
                    Or tap an animal from the dive board
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {currentPrompt.quickBoard.map((c) => {
                      const isRejected = rejectedIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          disabled={isRejected}
                          onClick={() => handleTryCreature(c)}
                          className={`nyt-tile flex min-h-[84px] flex-col items-center justify-center rounded-lg px-2 py-2.5 text-center ${
                            isRejected
                              ? 'bg-[#F5F5F0] text-[#A3A3A3] opacity-45 cursor-not-allowed line-through'
                              : 'bg-[#EFEFE6] text-[#121212] hover:bg-[#E4E4DA] cursor-pointer'
                          }`}
                        >
                          <span
                            className="text-2xl leading-none sm:text-3xl"
                            aria-hidden="true"
                          >
                            {c.emoji}
                          </span>
                          <span className="mt-1.5 text-[11px] font-bold uppercase tracking-wide leading-tight sm:text-xs">
                            {c.commonName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Prompt Result + Rarity Reveal + Deep Cuts Missed */
              <div className="animate-pop rounded-xl border border-[#DFDFDF] bg-[#FAFAFA] p-5 space-y-4">
                {lockedCreature && lockedTier ? (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${
                        TIER_BADGE_CLASSES[lockedTier.tier]
                      }`}
                    >
                      <Anchor className="h-3.5 w-3.5" />
                      +{lockedTier.depthMeters}m · {lockedTier.zone} · {lockedTier.label}
                    </span>
                    <p className="font-editorial text-xl font-bold text-[#121212]">
                      {lockedCreature.emoji} {lockedCreature.commonName}
                    </p>
                    <p className="text-sm font-medium text-[#444444]">
                      {lockedCreature.funFact}
                    </p>
                    {viewMode === 'scientist' && (
                      <p className="text-xs italic text-[#5A5A5A]">
                        {lockedCreature.scientist.scientificName} ·{' '}
                        {lockedCreature.scientist.gameTheoryConcept}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="font-editorial text-lg font-bold text-[#121212]">
                      Passed · 0m
                    </p>
                    <p className="mt-1 text-xs text-[#666666]">
                      No depth gained on this dive—check out the deep cuts below!
                    </p>
                  </div>
                )}

                <div className="rounded-lg border border-[#EAEAEA] bg-white p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                    Deep Cuts for Maximum Depth
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {currentPrompt.topDeepCuts.map((dc) => {
                      const dcTier = getCreatureRarity(dc);
                      return (
                        <span
                          key={dc.id}
                          className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE6] px-2.5 py-1 text-xs font-semibold text-[#121212]"
                        >
                          <span>{dc.emoji}</span>
                          <span>{dc.commonName}</span>
                          <span className="text-[#666666]">({dcTier.depthMeters}m)</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextOrSummary}
                    className="sticker-btn inline-flex items-center gap-1.5 rounded-full bg-[#121212] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2E2E2E] sm:text-sm cursor-pointer"
                  >
                    <span>
                      {promptIndex < activeRound.prompts.length - 1
                        ? 'Next Dive'
                        : 'See Dive Summary'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
}
