import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Flame,
  Info,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shield,
  SkipForward,
  Sparkles,
  StepForward,
  Swords,
  Trash2,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { getAllCreatures, searchCreatures } from '../data/creatures';
import { Creature, CreatureGroup, SuperpowerBadge, ViewMode } from '../types/critter';
import {
  BattleUnitSnapshot,
  canAddCreatureToSquad,
  getSquadEnergy,
  MAX_SQUAD_ENERGY,
  MAX_SQUAD_SIZE,
  previewSquadSynergies,
  reorderSquad,
  simulateSquadRun,
  SquadRoundLog,
  SquadRunResult,
  SUPERPOWER_INFO,
  validateSquad,
} from '../utils/squadEngine';

export interface SquadClashModeProps {
  viewMode: ViewMode;
  onUnlockCreature: (creatureId: string) => void;
  onPlaySound: (kind: 'tap' | 'win' | 'hit' | 'unlock') => void;
}

const CREATURE_GROUPS: Array<'All' | CreatureGroup> = [
  'All',
  'Mammal',
  'Bird',
  'Reptile',
  'Amphibian',
  'Sea Creature',
  'Bug',
];

function SuperpowerTooltipPill({
  badge,
  viewMode,
  creature,
  isOpen,
  onToggle,
}: {
  badge: SuperpowerBadge;
  viewMode: ViewMode;
  creature?: Creature;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const meta = SUPERPOWER_INFO[badge];

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        onMouseEnter={() => {
          if (!isOpen) onToggle();
        }}
        aria-label={`Explain ${badge} superpower`}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold transition-transform hover:scale-105 ${meta.accentBg} ${meta.accentText} ${meta.accentBorder}`}
      >
        <span>{meta.emoji}</span>
        <span>{viewMode === 'scientist' ? meta.scientistTitle : meta.kidTitle}</span>
        <Info className="h-3 w-3 opacity-75" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          onClick={(e) => e.stopPropagation()}
          className="animate-pop absolute left-0 top-full z-30 mt-1.5 w-64 rounded-2xl border-2 border-slate-800 bg-white p-3 text-left shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
              {meta.emoji} {viewMode === 'scientist' ? meta.scientistTitle : meta.kidTitle}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className="rounded-full px-1.5 text-xs font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              ✕
            </button>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {viewMode === 'scientist' ? meta.scientistRule : meta.kidRule}
          </p>
          {viewMode === 'scientist' && creature && (
            <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-[11px] italic text-slate-500">
              {creature.scientist.scientificName} · {creature.scientist.gameTheoryConcept}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ArenaUnitCard({
  unit,
  viewMode,
  isActor,
  isTarget,
  isLead,
}: {
  unit: BattleUnitSnapshot;
  viewMode: ViewMode;
  isActor: boolean;
  isTarget: boolean;
  isLead: boolean;
}) {
  const meta = SUPERPOWER_INFO[unit.creature.superpowerBadge];
  const hpPercent = Math.max(0, Math.round((unit.hp / unit.maxHp) * 100));
  const powerChanged = unit.power !== unit.basePower;
  const shieldBoosted = unit.shield > unit.baseShield;

  return (
    <div
      className={`sticker-card relative rounded-2xl border-2 p-3 transition-all duration-200 ${
        !unit.alive
          ? 'border-slate-300 bg-slate-100 opacity-45 grayscale'
          : isActor
            ? 'scale-[1.03] border-amber-500 bg-amber-50 ring-4 ring-amber-300/60'
            : isTarget
              ? 'border-rose-500 bg-rose-50 ring-4 ring-rose-300/60'
              : unit.side === 'ally'
                ? 'border-emerald-300 bg-white'
                : 'border-indigo-300 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-2xl shadow-inner">
            {unit.creature.emoji}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="font-display text-sm font-bold text-slate-900">
                {unit.creature.commonName}
              </span>
              {isLead && unit.alive && (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-900">
                  Lead
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-slate-500">
              {viewMode === 'scientist'
                ? `${unit.creature.scientist.scientificName} · ${unit.creature.diet}`
                : `${unit.creature.group} · ${unit.creature.diet}`}
            </p>
          </div>
        </div>
        {!unit.alive && (
          <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            Fainted
          </span>
        )}
      </div>

      <div className="mt-2.5">
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-600">
          <span>Stamina</span>
          <span>
            {unit.hp}/{unit.maxHp} HP
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              hpPercent > 50 ? 'bg-emerald-500' : hpPercent > 20 ? 'bg-amber-500' : 'bg-rose-500'
            }`}
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-extrabold ${
              powerChanged
                ? unit.power > unit.basePower
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
                : 'bg-orange-100 text-orange-800'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            {unit.power}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-extrabold ${
              shieldBoosted ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            {unit.shield}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.accentBg} ${meta.accentText} ${meta.accentBorder}`}
        >
          {meta.emoji} {viewMode === 'scientist' ? meta.scientistTitle.split('·')[0].trim() : meta.kidTitle}
        </span>
      </div>
    </div>
  );
}

export function SquadClashMode({
  viewMode,
  onUnlockCreature,
  onPlaySound,
}: SquadClashModeProps) {
  const allCreatures = useMemo(() => getAllCreatures(), []);

  const [squad, setSquad] = useState<Creature[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<'All' | CreatureGroup>('All');
  const [openTooltipId, setOpenTooltipId] = useState<string | null>(null);

  // Battle playback state
  const [runResult, setRunResult] = useState<SquadRunResult | null>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const usedEnergy = useMemo(() => getSquadEnergy(squad), [squad]);
  const validation = useMemo(() => validateSquad(squad), [squad]);
  const synergies = useMemo(() => previewSquadSynergies(squad), [squad]);

  const filteredCreatures = useMemo(() => {
    const base = searchQuery.trim() ? searchCreatures(searchQuery) : allCreatures;
    if (selectedGroup === 'All') return base;
    return base.filter((c) => c.group === selectedGroup);
  }, [allCreatures, searchQuery, selectedGroup]);

  const currentRound: SquadRoundLog | null =
    runResult && runResult.rounds[roundIndex] ? runResult.rounds[roundIndex] : null;
  const currentStep =
    currentRound && currentRound.steps[stepIndex] ? currentRound.steps[stepIndex] : null;

  const isRoundAtEnd = Boolean(
    currentRound && stepIndex >= currentRound.steps.length - 1
  );
  const isRunComplete = Boolean(
    runResult && roundIndex === runResult.rounds.length - 1 && isRoundAtEnd
  );

  // Auto-play timer for step-by-step battle animation
  useEffect(() => {
    if (!isAutoPlaying || !currentRound) return;
    if (stepIndex >= currentRound.steps.length - 1) {
      setIsAutoPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const nextIdx = stepIndex + 1;
      const nextStep = currentRound.steps[nextIdx];
      setStepIndex(nextIdx);
      if (nextStep) {
        if (nextStep.kind === 'clash' || nextStep.kind === 'counter') {
          onPlaySound('hit');
        } else if (nextStep.kind === 'result' && currentRound.outcome === 'win') {
          onPlaySound('win');
        } else {
          onPlaySound('tap');
        }
      }
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, currentRound, stepIndex, onPlaySound]);

  function handleAddCreature(creature: Creature) {
    setOpenTooltipId(null);
    const inSquadIndex = squad.findIndex((c) => c.id === creature.id);
    if (inSquadIndex !== -1) {
      onPlaySound('tap');
      setSquad((prev) => prev.filter((c) => c.id !== creature.id));
      return;
    }

    const check = canAddCreatureToSquad(squad, creature);
    if (!check.allowed) {
      onPlaySound('hit');
      return;
    }

    onPlaySound('unlock');
    onUnlockCreature(creature.id);
    setSquad((prev) => [...prev, creature]);
  }

  function handleRemoveSlot(index: number) {
    onPlaySound('tap');
    setSquad((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleMoveSlot(fromIndex: number, direction: -1 | 1) {
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= squad.length) return;
    onPlaySound('tap');
    setSquad((prev) => reorderSquad(prev, fromIndex, toIndex));
  }

  function handleQuickPick() {
    onPlaySound('tap');
    // Pick up to 3 varied creatures that fit inside MAX_SQUAD_ENERGY
    const preferredIds = ['meerkat', 'cleaner-wrasse', 'frilled-lizard', 'poison-dart-frog'];
    const picked: Creature[] = [];
    for (const id of preferredIds) {
      const found = allCreatures.find((c) => c.id === id);
      if (found && canAddCreatureToSquad(picked, found).allowed) {
        picked.push(found);
      }
      if (picked.length >= MAX_SQUAD_SIZE) break;
    }
    if (picked.length < MAX_SQUAD_SIZE) {
      for (const c of allCreatures) {
        if (canAddCreatureToSquad(picked, c).allowed) {
          picked.push(c);
        }
        if (picked.length >= MAX_SQUAD_SIZE) break;
      }
    }
    for (const c of picked) {
      onUnlockCreature(c.id);
    }
    setSquad(picked);
  }

  function handleStartBattle() {
    if (!validation.valid) return;
    onPlaySound('tap');
    setOpenTooltipId(null);
    const result = simulateSquadRun(squad);
    setRunResult(result);
    setRoundIndex(0);
    setStepIndex(0);
    setIsAutoPlaying(true);

    if (result.overallVictory) {
      for (const c of squad) {
        onUnlockCreature(c.id);
      }
    }
  }

  function handleNextStep() {
    if (!currentRound) return;
    setIsAutoPlaying(false);
    if (stepIndex < currentRound.steps.length - 1) {
      const nextIdx = stepIndex + 1;
      const nextStep = currentRound.steps[nextIdx];
      setStepIndex(nextIdx);
      if (nextStep?.kind === 'clash' || nextStep?.kind === 'counter') {
        onPlaySound('hit');
      } else if (nextStep?.kind === 'result' && currentRound.outcome === 'win') {
        onPlaySound('win');
      } else {
        onPlaySound('tap');
      }
    }
  }

  function handleSkipRound() {
    if (!currentRound) return;
    setIsAutoPlaying(false);
    setStepIndex(currentRound.steps.length - 1);
    onPlaySound(currentRound.outcome === 'win' ? 'win' : 'tap');
  }

  function handleNextRound() {
    if (!runResult) return;
    if (roundIndex < runResult.rounds.length - 1) {
      onPlaySound('tap');
      setRoundIndex((prev) => prev + 1);
      setStepIndex(0);
      setIsAutoPlaying(true);
    }
  }

  function handleBackToDraft() {
    onPlaySound('tap');
    setIsAutoPlaying(false);
    setRunResult(null);
    setRoundIndex(0);
    setStepIndex(0);
  }

  function handleReplayBattle() {
    onPlaySound('tap');
    setRoundIndex(0);
    setStepIndex(0);
    setIsAutoPlaying(true);
  }

  // BATTLE PLAYBACK VIEW
  if (runResult && currentRound && currentStep) {
    const allyLeadUid = currentStep.allies.find((u) => u.alive)?.uid;
    const enemyLeadUid = currentStep.enemies.find((u) => u.alive)?.uid;

    return (
      <section className="space-y-5" onClick={() => setOpenTooltipId(null)}>
        {/* Top 4-Round Stepper */}
        <div className="sticker-card rounded-3xl border-2 border-amber-300 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                4-Round Squad Clash
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                {viewMode === 'scientist'
                  ? 'Watch game-theory equilibria resolve step-by-step across 4 ecological arenas.'
                  : 'Watch your critters trigger their teamwork powers and battle 4 rival squads!'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleBackToDraft}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Edit Squad
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {runResult.rounds.map((r, idx) => {
              const isCurrent = idx === roundIndex;
              const isCompleted = idx < roundIndex || (idx === roundIndex && isRoundAtEnd);
              return (
                <button
                  key={r.roundId}
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setIsAutoPlaying(false);
                    setRoundIndex(idx);
                    setStepIndex(0);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left transition-all ${
                    isCurrent
                      ? 'border-amber-500 bg-amber-50 shadow-sm'
                      : isCompleted
                        ? r.outcome === 'win'
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : r.outcome === 'loss'
                            ? 'border-rose-300 bg-rose-50/70'
                            : 'border-slate-300 bg-slate-50'
                        : 'border-slate-200 bg-white opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-xs font-extrabold text-slate-900">
                      <span>{r.emoji}</span>
                      <span className="truncate">R{r.roundNumber}</span>
                      {r.isAmbush && (
                        <span className="rounded bg-orange-500 px-1 py-0.5 text-[9px] font-black text-white">
                          AMBUSH
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] font-semibold text-slate-600">
                      {r.roundName.split('·')[1]?.trim() ?? r.roundName}
                    </p>
                  </div>
                  {isCompleted && (
                    <span>
                      {r.outcome === 'win' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : r.outcome === 'loss' ? (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      ) : (
                        <span className="text-xs font-bold text-slate-500">TIE</span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Round Banner */}
        <div
          className={`sticker-card rounded-3xl border-2 p-4 ${
            currentRound.isAmbush
              ? 'border-orange-400 bg-gradient-to-r from-orange-50 to-amber-50'
              : 'border-sky-300 bg-gradient-to-r from-sky-50 to-emerald-50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentRound.emoji}</span>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {currentRound.roundName}
                </h3>
                <p className="text-xs font-bold text-slate-700">
                  {viewMode === 'scientist'
                    ? currentRound.traitScientist
                    : currentRound.traitKid}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-slate-700 shadow-sm">
              Step {stepIndex + 1} of {currentRound.steps.length}
            </span>
          </div>
        </div>

        {/* Battle Callout + Playback Controls */}
        <div className="sticker-card rounded-3xl border-2 border-slate-800 bg-white p-4">
          <div
            key={`${currentRound.roundId}-${stepIndex}`}
            className={`animate-pop rounded-2xl border-2 p-4 ${
              currentStep.kind === 'synergy'
                ? 'border-fuchsia-300 bg-fuchsia-50'
                : currentStep.kind === 'counter'
                  ? 'border-rose-300 bg-rose-50'
                  : currentStep.kind === 'result'
                    ? currentRound.outcome === 'win'
                      ? 'border-emerald-400 bg-emerald-50'
                      : 'border-amber-300 bg-amber-50'
                    : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                {currentStep.kind === 'synergy'
                  ? 'Superpower Trigger'
                  : currentStep.kind === 'counter'
                    ? 'Counter Zap!'
                    : currentStep.kind === 'clash'
                      ? 'Battle Clash!'
                      : 'Round Result'}
              </span>
              {viewMode === 'scientist' && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-800">
                  {currentStep.scientistLabel}
                </span>
              )}
            </div>
            <p className="mt-2 font-display text-base font-bold text-slate-900 sm:text-lg">
              {currentStep.kidCallout}
            </p>
          </div>

          {/* Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onPlaySound('tap');
                  setIsAutoPlaying((prev) => !prev);
                }}
                disabled={isRoundAtEnd}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="h-4 w-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Auto Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                disabled={isRoundAtEnd}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-700 bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <StepForward className="h-4 w-4" />
                Next Step
              </button>

              <button
                type="button"
                onClick={handleSkipRound}
                disabled={isRoundAtEnd}
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Skip Round
              </button>
            </div>

            {isRoundAtEnd && roundIndex < runResult.rounds.length - 1 && (
              <button
                type="button"
                onClick={handleNextRound}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-indigo-800 bg-indigo-600 px-5 py-2 text-sm font-extrabold text-white"
              >
                Next Round ({runResult.rounds[roundIndex + 1].roundNumber}/4)
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Arena Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-11 lg:items-center">
          {/* Player Squad */}
          <div className="space-y-2.5 lg:col-span-5">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-sm font-bold uppercase tracking-wide text-emerald-800">
                Your Squad (Lead = Slot 1)
              </span>
              <span className="text-xs font-bold text-slate-500">
                {currentStep.allies.filter((u) => u.alive).length}/{currentStep.allies.length} Ready
              </span>
            </div>
            <div className="space-y-2.5">
              {currentStep.allies.map((unit) => (
                <ArenaUnitCard
                  key={unit.uid}
                  unit={unit}
                  viewMode={viewMode}
                  isActor={currentStep.actorUid === unit.uid}
                  isTarget={currentStep.targetUid === unit.uid}
                  isLead={unit.uid === allyLeadUid}
                />
              ))}
            </div>
          </div>

          {/* VS Divider */}
          <div className="flex items-center justify-center lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-slate-900 bg-amber-300 font-display text-lg font-black text-slate-900 shadow-md">
              VS
            </div>
          </div>

          {/* Enemy Squad */}
          <div className="space-y-2.5 lg:col-span-5">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-sm font-bold uppercase tracking-wide text-indigo-800">
                Rival Squad
              </span>
              <span className="text-xs font-bold text-slate-500">
                {currentStep.enemies.filter((u) => u.alive).length}/{currentStep.enemies.length} Ready
              </span>
            </div>
            <div className="space-y-2.5">
              {currentStep.enemies.map((unit) => (
                <ArenaUnitCard
                  key={unit.uid}
                  unit={unit}
                  viewMode={viewMode}
                  isActor={currentStep.actorUid === unit.uid}
                  isTarget={currentStep.targetUid === unit.uid}
                  isLead={unit.uid === enemyLeadUid}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Final 4-Round Summary Banner */}
        {isRunComplete && (
          <div
            className={`sticker-card animate-pop rounded-3xl border-2 p-6 text-center ${
              runResult.overallVictory
                ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 via-amber-50 to-white'
                : 'border-amber-400 bg-gradient-to-br from-amber-50 to-white'
            }`}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300 text-slate-900 shadow">
              <Trophy className="h-8 w-8" />
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-slate-900">
              {runResult.champion
                ? 'Unstoppable! 4/4 Champion Squad!'
                : runResult.overallVictory
                  ? `Awesome Teamwork! ${runResult.wins}/4 Rounds Won!`
                  : `Good Try! ${runResult.wins}/4 Rounds Won`}
            </h3>
            <p className="mx-auto mt-1 max-w-xl text-sm font-semibold text-slate-600">
              {viewMode === 'scientist'
                ? `Run Summary: ${runResult.wins} Wins · ${runResult.losses} Losses · ${runResult.draws} Draws (${runResult.totalEnergy}/10 Energy). Try reordering slots to optimize Mimicry and Mutualism payoffs!`
                : `You won ${runResult.wins} out of 4 rounds using ${runResult.totalEnergy}/10 Energy! Try swapping Slot 1–3 order or pairing different animal groups to beat every rival!`}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReplayBattle}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
                Replay 4 Rounds
              </button>
              <button
                type="button"
                onClick={handleBackToDraft}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-900 bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-white"
              >
                <Sparkles className="h-4 w-4" />
                Draft New Squad
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // DRAFT PHASE VIEW
  return (
    <section className="space-y-6" onClick={() => setOpenTooltipId(null)}>
      {/* Top 10-Energy Budget & 3-Slot Squad Tray */}
      <div className="sticker-card rounded-3xl border-2 border-amber-300 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Squad Clash · Build Your 3-Critter Team!
            </h2>
            <p className="text-xs font-semibold text-slate-600 sm:text-sm">
              {viewMode === 'scientist'
                ? 'Draft up to 3 organisms within a 10-Energy constraint. Slot order determines Mimicry, Mutualism, and Threat Signaling payoffs.'
                : 'Pick up to 3 critters (10 Energy max), put them in order, and battle 4 wild rival squads!'}
            </p>
          </div>

          {/* 10-Energy Meter */}
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-amber-900">
                <Zap className="h-4 w-4 fill-amber-500 text-amber-600" />
                Squad Energy
              </span>
              <span className="font-display text-base font-black text-slate-900">
                {usedEnergy} / {MAX_SQUAD_ENERGY}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1" aria-label={`Energy ${usedEnergy} of ${MAX_SQUAD_ENERGY}`}>
              {Array.from({ length: MAX_SQUAD_ENERGY }, (_, idx) => {
                const filled = idx < usedEnergy;
                return (
                  <span
                    key={idx}
                    className={`h-3 w-4 rounded-sm transition-colors ${
                      filled
                        ? usedEnergy === MAX_SQUAD_ENERGY
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                        : 'bg-amber-200/70'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Slot Squad Tray */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[0, 1, 2].map((slotIdx) => {
            const member = squad[slotIdx];
            const synergy = synergies[slotIdx];
            const slotTitle =
              slotIdx === 0
                ? 'Slot 1 · Front Lead'
                : slotIdx === 1
                  ? 'Slot 2 · Middle'
                  : 'Slot 3 · Backline';

            if (!member) {
              return (
                <div
                  key={slotIdx}
                  className="flex min-h-[168px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center"
                >
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-600">
                    {slotTitle}
                  </span>
                  <p className="mt-2 text-xs font-bold text-slate-500">
                    Tap any critter card below to fill this slot!
                  </p>
                </div>
              );
            }

            return (
              <div
                key={member.id}
                className="sticker-card animate-pop relative flex flex-col justify-between rounded-2xl border-2 border-emerald-400 bg-gradient-to-b from-emerald-50/70 to-white p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                      {slotTitle}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black text-amber-900">
                      <Zap className="h-3 w-3 fill-amber-500 text-amber-600" />
                      {member.stats.energyCost}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                      {member.emoji}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-slate-900">
                        {member.commonName}
                      </h3>
                      <p className="truncate text-[11px] font-semibold text-slate-500">
                        {viewMode === 'scientist'
                          ? member.scientist.scientificName
                          : `${member.group} · ${member.diet}`}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-orange-100 px-2 py-0.5 text-xs font-extrabold text-orange-800">
                      <Swords className="h-3.5 w-3.5" />
                      {member.stats.power}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-sky-800">
                      <Shield className="h-3.5 w-3.5" />
                      {member.stats.shield}
                    </span>
                    <SuperpowerTooltipPill
                      badge={member.superpowerBadge}
                      viewMode={viewMode}
                      creature={member}
                      isOpen={openTooltipId === `tray-${member.id}`}
                      onToggle={() =>
                        setOpenTooltipId((prev) =>
                          prev === `tray-${member.id}` ? null : `tray-${member.id}`
                        )
                      }
                    />
                  </div>

                  {synergy && (
                    <p
                      className={`mt-2 rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                        synergy.active
                          ? 'bg-emerald-100/80 text-emerald-900'
                          : 'bg-amber-100/80 text-amber-900'
                      }`}
                    >
                      {viewMode === 'scientist' ? synergy.scientistSummary : synergy.kidSummary}
                    </p>
                  )}
                </div>

                {/* Reorder & Remove */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveSlot(slotIdx, -1)}
                      disabled={slotIdx === 0}
                      aria-label={`Move ${member.commonName} left`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveSlot(slotIdx, 1)}
                      disabled={slotIdx >= squad.length - 1}
                      aria-label={`Move ${member.commonName} right`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(slotIdx)}
                    aria-label={`Remove ${member.commonName}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleQuickPick}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Quick Synergy Team
            </button>
            {squad.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onPlaySound('tap');
                  setSquad([]);
                }}
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleStartBattle}
            disabled={!validation.valid}
            className="sticker-btn inline-flex items-center gap-2 rounded-2xl border-2 border-slate-900 bg-emerald-500 px-6 py-3 font-display text-base font-bold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Flame className="h-5 w-5" />
            Battle 4 Rounds!
          </button>
        </div>
      </div>

      {/* Draft Catalog Search & Group Filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search critters, habitats, or superpowers..."
              aria-label="Search critters"
              className="w-full rounded-2xl border-2 border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CREATURE_GROUPS.map((grp) => {
              const active = selectedGroup === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setSelectedGroup(grp);
                  }}
                  className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-slate-900 bg-amber-300 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {grp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Draft Cards Grid */}
        {filteredCreatures.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-sm font-bold text-slate-500">
            No critters match "{searchQuery}". Try clearing your search!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCreatures.map((creature) => {
              const inSquad = squad.some((c) => c.id === creature.id);
              const addCheck = canAddCreatureToSquad(squad, creature);
              const disabled = !inSquad && !addCheck.allowed;

              return (
                <div
                  key={creature.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleAddCreature(creature)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleAddCreature(creature);
                    }
                  }}
                  className={`sticker-card group relative flex cursor-pointer flex-col justify-between rounded-3xl border-2 p-4 text-left transition-all ${
                    inSquad
                      ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-300'
                      : disabled
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-65'
                        : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-amber-400'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-3xl shadow-inner">
                          {creature.emoji}
                        </span>
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {creature.commonName}
                          </h3>
                          <p className="text-xs font-semibold text-slate-500">
                            {viewMode === 'scientist'
                              ? `${creature.scientist.scientificName} · ${creature.group}`
                              : `${creature.group} · ${creature.habitat} · ${creature.diet}`}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-900">
                        <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
                        {creature.stats.energyCost}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      {viewMode === 'scientist'
                        ? creature.scientist.evolutionaryExplanation
                        : creature.funFact}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-orange-100 px-2 py-0.5 text-xs font-extrabold text-orange-800">
                        <Swords className="h-3.5 w-3.5" />
                        {creature.stats.power}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-sky-800">
                        <Shield className="h-3.5 w-3.5" />
                        {creature.stats.shield}
                      </span>
                      <SuperpowerTooltipPill
                        badge={creature.superpowerBadge}
                        viewMode={viewMode}
                        creature={creature}
                        isOpen={openTooltipId === `card-${creature.id}`}
                        onToggle={() =>
                          setOpenTooltipId((prev) =>
                            prev === `card-${creature.id}` ? null : `card-${creature.id}`
                          )
                        }
                      />
                    </div>

                    <span
                      className={`text-xs font-extrabold ${
                        inSquad
                          ? 'text-emerald-700'
                          : disabled
                            ? 'text-slate-400'
                            : 'text-amber-700 group-hover:text-amber-900'
                      }`}
                    >
                      {inSquad
                        ? '✓ In Squad'
                        : disabled
                          ? addCheck.reason
                          : '+ Draft'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
