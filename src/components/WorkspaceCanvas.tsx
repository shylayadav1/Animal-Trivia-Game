import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Eraser,
  Eye,
  FlaskConical,
  GitBranch,
  Lightbulb,
  Pin,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CATALYST_BY_ID,
  CHAPTERS,
  ChapterId,
  EvolutionQuest,
  getBranchProgressForOrganism,
  ORGANISM_BY_ID,
  ORGANISMS,
  Organism,
} from '../data/evolutionData';
import {
  ActiveHint,
  ConfettiBurst,
  DiscoveryToast,
  DockSlotSelection,
  MergeBurst,
  PersistedEvolutionState,
  ViewMode,
  WorkspaceItem,
  WorkspaceItemKind,
} from '../hooks/useEvolutionGame';
import { OrganismIllustration } from './OrganismIllustration';

const SNAP_RADIUS_PX = 90;

const ROMAN_CHAPTER: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export interface WorkspaceCanvasProps {
  state: PersistedEvolutionState;
  currentChapter: ChapterId;
  activeQuests: EvolutionQuest[];
  slot1: DockSlotSelection | null;
  slot2: DockSlotSelection | null;
  pinSlot1: boolean;
  discoveryToast: DiscoveryToast | null;
  mismatchMessage: string | null;
  wiggleInstanceIds: string[];
  wiggleDock: boolean;
  activeHint: ActiveHint | null;
  confetti: ConfettiBurst | null;
  mergeBurst: MergeBurst | null;
  shimmerOrganismIds: Set<string>;
  shimmerCatalystIds: Set<string>;
  onMoveItem: (instanceId: string, xPercent: number, yPercent: number) => void;
  onSpawnItem: (
    itemId: string,
    kind: WorkspaceItemKind,
    xPercent?: number,
    yPercent?: number
  ) => void;
  onDuplicateItem: (instanceId: string) => void;
  onRemoveItem: (instanceId: string) => void;
  onCombineAny: (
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
  ) => boolean;
  onSelectDockOrItem: (itemId: string, kind: WorkspaceItemKind) => void;
  onClearSlot1: () => void;
  onClearSlot2: () => void;
  onTogglePinSlot1: () => void;
  onCleanUpBoard: () => void;
  onRestoreStarters: () => void;
  onUseHintSpark: () => void;
  onOpenTreeOfLife: () => void;
  onOpenEncyclopedia: () => void;
  onOpenCompletionModal: () => void;
  onInspectOrganism: (organism: Organism) => void;
  onToggleViewMode: (mode: ViewMode) => void;
  onToggleMute: () => void;
  onDismissToast: () => void;
  onDismissMismatch: () => void;
  onDismissHint: () => void;
}

const CONFETTI_OFFSETS = [
  { tx: '-38px', ty: '-44px', color: '#2A6F68' },
  { tx: '34px', ty: '-42px', color: '#B85A32' },
  { tx: '-48px', ty: '10px', color: '#466D49' },
  { tx: '46px', ty: '14px', color: '#B8862D' },
  { tx: '-16px', ty: '-56px', color: '#B85A32' },
  { tx: '18px', ty: '-52px', color: '#2A6F68' },
];

function getDockSlotMeta(slot: DockSlotSelection | null) {
  if (!slot) return null;
  if (slot.kind === 'organism') {
    const org = ORGANISM_BY_ID.get(slot.itemId);
    return org ? { id: org.id, label: org.explorer.name, kind: slot.kind } : null;
  }
  const cat = CATALYST_BY_ID.get(slot.itemId);
  return cat ? { id: cat.id, label: cat.name, kind: slot.kind } : null;
}

export function WorkspaceCanvas({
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
  shimmerOrganismIds,
  shimmerCatalystIds,
  onMoveItem,
  onSpawnItem,
  onDuplicateItem,
  onRemoveItem,
  onCombineAny,
  onSelectDockOrItem,
  onClearSlot1,
  onClearSlot2,
  onTogglePinSlot1,
  onCleanUpBoard,
  onRestoreStarters,
  onUseHintSpark,
  onOpenTreeOfLife,
  onOpenEncyclopedia,
  onOpenCompletionModal,
  onInspectOrganism,
  onToggleViewMode,
  onToggleMute,
  onDismissToast,
  onDismissMismatch,
  onDismissHint,
}: WorkspaceCanvasProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [hoverTargetId, setHoverTargetId] = useState<string | null>(null);
  const dragStartRef = useRef<{
    instanceId: string;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const chapterInfo = CHAPTERS.find((c) => c.id === currentChapter);
  const isOnboarding = state.discoveredOrganismIds.length === 1;
  const isJournalComplete = state.discoveredOrganismIds.length === ORGANISMS.length;
  const isScientist = state.viewMode === 'scientist';
  const slot1Meta = getDockSlotMeta(slot1);
  const slot2Meta = getDockSlotMeta(slot2);

  const chapterBadgeText = useMemo(() => {
    const discovered = new Set(state.discoveredOrganismIds);
    const countChapter = (ch: ChapterId) =>
      ORGANISMS.filter((o) => o.chapter === ch && discovered.has(o.id)).length;
    if (currentChapter === 1) {
      return `Ch. 1 · ${Math.min(countChapter(1), 7)}/7 to Ch. 2`;
    }
    if (currentChapter === 2) {
      return `Ch. 2 · ${Math.min(countChapter(2), 8)}/8 to Ch. 3`;
    }
    if (currentChapter === 3) {
      return `Ch. 3 · ${Math.min(countChapter(3), 6)}/6 to Ch. 4`;
    }
    const ch4Total = ORGANISMS.filter((o) => o.chapter === 4).length;
    return `Ch. 4 · ${countChapter(4)}/${ch4Total} Final Era`;
  }, [currentChapter, state.discoveredOrganismIds]);

  const activeQuestBadgeText = useMemo(() => {
    const quest = activeQuests[0];
    if (!quest) return null;
    const discovered = new Set(state.discoveredOrganismIds);
    const foundTargets = quest.targetOrganismIds.filter((id) =>
      discovered.has(id)
    ).length;
    return `Quest: ${quest.title} · ${foundTargets}/${quest.targetOrganismIds.length}`;
  }, [activeQuests, state.discoveredOrganismIds]);

  const onboardingCell = isOnboarding
    ? state.workspaceItems.find(
        (item) => item.kind === 'organism' && item.itemId === 'single-cell'
      )
    : undefined;
  const onboardingOcean = isOnboarding
    ? state.workspaceItems.find(
        (item) => item.kind === 'catalyst' && item.itemId === 'warm-ocean'
      )
    : undefined;

  function toBoardPercent(clientX: number, clientY: number): { x: number; y: number } {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: 50, y: 45 };
    }
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(8, Math.min(92, x)),
      y: Math.max(12, Math.min(82, y)),
    };
  }

  function findNearbyItem(
    xPercent: number,
    yPercent: number,
    excludeInstanceId?: string
  ): WorkspaceItem | null {
    const rect = boardRef.current?.getBoundingClientRect();
    const usePixelSpace = Boolean(rect && rect.width > 0 && rect.height > 0);

    let best: WorkspaceItem | null = null;
    let bestDist = usePixelSpace ? SNAP_RADIUS_PX : 14;

    for (const item of state.workspaceItems) {
      if (item.instanceId === excludeInstanceId) continue;
      let dist: number;
      if (usePixelSpace && rect) {
        const dxPx = ((item.xPercent - xPercent) / 100) * rect.width;
        const dyPx = ((item.yPercent - yPercent) / 100) * rect.height;
        dist = Math.hypot(dxPx, dyPx);
      } else {
        const dx = item.xPercent - xPercent;
        const dy = item.yPercent - yPercent;
        dist = Math.hypot(dx, dy);
      }
      if (dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    }
    return best;
  }

  function handlePointerDownItem(
    e: React.PointerEvent<HTMLButtonElement>,
    item: WorkspaceItem
  ) {
    if (e.button === 2) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDraggingId(item.instanceId);
    dragStartRef.current = {
      instanceId: item.instanceId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
  }

  function handlePointerMoveItem(
    e: React.PointerEvent<HTMLButtonElement>,
    item: WorkspaceItem
  ) {
    const info = dragStartRef.current;
    if (!info || info.instanceId !== item.instanceId) return;

    const distMoved = Math.hypot(e.clientX - info.startX, e.clientY - info.startY);
    if (distMoved > 6) {
      info.moved = true;
      const { x, y } = toBoardPercent(e.clientX, e.clientY);
      onMoveItem(item.instanceId, x, y);
      const nearby = findNearbyItem(x, y, item.instanceId);
      setHoverTargetId(nearby ? nearby.instanceId : null);
    }
  }

  function handlePointerUpItem(
    e: React.PointerEvent<HTMLButtonElement>,
    item: WorkspaceItem
  ) {
    const info = dragStartRef.current;
    dragStartRef.current = null;
    setDraggingId(null);
    setHoverTargetId(null);

    if (!info || info.instanceId !== item.instanceId) return;

    if (!info.moved) {
      if (e.detail >= 2) {
        return;
      }
      onSelectDockOrItem(item.itemId, item.kind);
      return;
    }

    const { x, y } = toBoardPercent(e.clientX, e.clientY);
    const target = findNearbyItem(x, y, item.instanceId);
    if (target) {
      onCombineAny(item.itemId, item.kind, target.itemId, target.kind, {
        spawnX: target.xPercent,
        spawnY: target.yPercent,
        consumeInstanceIds: [item.instanceId, target.instanceId],
      });
    }
  }

  function handlePointerCancelItem(
    _e: React.PointerEvent<HTMLButtonElement>,
    item: WorkspaceItem
  ) {
    if (dragStartRef.current?.instanceId === item.instanceId) {
      dragStartRef.current = null;
    }
    setDraggingId((prev) => (prev === item.instanceId ? null : prev));
    setHoverTargetId(null);
  }

  function handleDragOverBoard(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const { x, y } = toBoardPercent(e.clientX, e.clientY);
    const nearby = findNearbyItem(x, y);
    setHoverTargetId(nearby ? nearby.instanceId : null);
  }

  function handleDragLeaveBoard(e: React.DragEvent<HTMLDivElement>) {
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) {
      return;
    }
    const rect = boardRef.current?.getBoundingClientRect();
    if (
      rect &&
      (e.clientX !== 0 || e.clientY !== 0) &&
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    ) {
      return;
    }
    setHoverTargetId(null);
  }

  function handleDropFromLibrary(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setHoverTargetId(null);
    const raw = e.dataTransfer.getData('application/cladecraft');
    if (!raw) return;
    try {
      const payload = JSON.parse(raw) as {
        itemId: string;
        kind: WorkspaceItemKind;
      };
      const { x, y } = toBoardPercent(e.clientX, e.clientY);
      const target = findNearbyItem(x, y);
      if (target) {
        onCombineAny(payload.itemId, payload.kind, target.itemId, target.kind, {
          spawnX: target.xPercent,
          spawnY: target.yPercent,
          consumeInstanceIds: [target.instanceId],
        });
      } else {
        onSpawnItem(payload.itemId, payload.kind, x, y);
      }
    } catch {
      // Ignore invalid drag payload
    }
  }

  return (
    <section
      aria-label="Evolution Workspace"
      className={`sandstone-canvas relative flex min-h-[540px] flex-1 flex-col justify-between overflow-hidden px-4 py-3 sm:px-5 sm:py-4 ${
        isScientist ? 'border-t-2 border-[#2A6F68]' : ''
      }`}
    >
      {/* Top Archival HUD + Explorer/Scientist Toggle */}
      <header className="relative z-20 flex flex-wrap items-start justify-between gap-2.5 border-b border-[#CFC4AE]/70 pb-2.5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-ui text-xl font-extrabold tracking-tight text-[#231F1C] sm:text-2xl">
              CLADECRAFT
            </h1>
            <span className="font-mono-spec rounded-md border border-[#2A6F68]/25 bg-[#E1EFEA] px-2.5 py-0.5 text-xs font-semibold text-[#2A6F68]">
              {state.discoveredOrganismIds.length} / {ORGANISMS.length} Species
            </span>
            <span
              title={chapterInfo?.title ?? `Chapter ${currentChapter}`}
              className="font-mono-spec rounded-md border border-[#CFC4AE] bg-[#FCF9F2] px-2.5 py-0.5 text-xs font-medium text-[#635B52]"
            >
              {chapterBadgeText}
            </span>
          </div>

          {activeQuestBadgeText && (
            <button
              type="button"
              onClick={onOpenEncyclopedia}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#B85A32]/30 bg-[#F6E6DC] px-2.5 py-0.5 text-xs font-semibold text-[#B85A32] transition hover:bg-[#efd8ca] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{activeQuestBadgeText}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isJournalComplete && (
            <button
              type="button"
              onClick={onOpenCompletionModal}
              aria-label="Evolution Complete Summary"
              title="Evolution Complete!"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#B8862D]/50 bg-[#F5ECD7] text-[#B8862D] shadow-xs transition hover:bg-[#ebdcb9] cursor-pointer"
            >
              <Trophy className="h-4 w-4" />
            </button>
          )}

          <div
            role="group"
            aria-label="Reading and science mode"
            className="inline-flex rounded-lg border border-[#CFC4AE] bg-[#E7DEC9] p-0.5"
          >
            <button
              type="button"
              onClick={() => onToggleViewMode('explorer')}
              aria-pressed={state.viewMode === 'explorer'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                state.viewMode === 'explorer'
                  ? 'bg-[#FCF9F2] text-[#231F1C] shadow-xs'
                  : 'text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Explorer</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('scientist')}
              aria-pressed={state.viewMode === 'scientist'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                state.viewMode === 'scientist'
                  ? 'bg-[#2A6F68] text-white shadow-xs'
                  : 'text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Scientist</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={state.muted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={state.muted}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] text-[#231F1C] shadow-xs transition hover:bg-[#E7DEC9] cursor-pointer"
          >
            {state.muted ? (
              <VolumeX className="h-4 w-4 text-[#635B52]" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Open Freeform Canvas */}
      <div
        ref={boardRef}
        onDragOver={handleDragOverBoard}
        onDragLeave={handleDragLeaveBoard}
        onDrop={handleDropFromLibrary}
        className="relative my-2 min-h-[290px] flex-1"
      >
        {isOnboarding && onboardingCell && onboardingOcean && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d={`M ${onboardingOcean.xPercent} ${onboardingOcean.yPercent} Q ${(onboardingOcean.xPercent + onboardingCell.xPercent) / 2} ${Math.max(
                8,
                Math.min(onboardingOcean.yPercent, onboardingCell.yPercent) - 12
              )} ${onboardingCell.xPercent} ${onboardingCell.yPercent}`}
              fill="none"
              stroke="#B8862D"
              strokeWidth="0.6"
              strokeDasharray="2 2"
              opacity="0.75"
            />
          </svg>
        )}

        {isOnboarding && (
          <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center">
            <div className="rounded-lg border border-[#CFC4AE] bg-[#FCF9F2]/95 px-4 py-1.5 text-xs font-medium text-[#231F1C] archival-plate-shadow">
              Drag <strong className="font-bold text-[#B85A32]">Warm Ocean</strong> onto{' '}
              <strong className="font-bold text-[#2A6F68]">Single Cell</strong> (or
              double-click to duplicate any tile!)
            </div>
          </div>
        )}

        {state.workspaceItems.length === 0 && !discoveryToast?.isNew && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="animate-pop flex max-w-xs flex-col items-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-5 text-center archival-plate-shadow ring-1 ring-inset ring-[#CFC4AE]/70">
              <p className="font-ui text-sm font-extrabold text-[#231F1C]">
                Your specimen bench is clear.
              </p>
              <p className="mt-1 text-xs text-[#635B52]">
                Drag items from the Discovery Library or restore your starting pair.
              </p>
              <button
                type="button"
                onClick={onRestoreStarters}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#2A6F68] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#225953] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore Starters</span>
              </button>
            </div>
          </div>
        )}

        {activeHint && (
          <div className="animate-pop absolute inset-x-0 top-2.5 z-20 flex justify-center">
            <div className="flex items-center gap-2 rounded-lg border border-[#B85A32]/40 bg-[#FCF9F2] px-4 py-1.5 text-xs font-semibold text-[#231F1C] archival-plate-shadow">
              <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#B85A32]" />
              <span>{activeHint.riddle}</span>
              <button
                type="button"
                onClick={onDismissHint}
                aria-label="Dismiss hint"
                className="ml-1 text-[#635B52] hover:text-[#231F1C] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {mismatchMessage && (
          <div className="animate-pop absolute inset-x-0 bottom-2.5 z-20 flex justify-center">
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-lg border border-[#B85A32]/40 bg-[#FCF9F2] px-4 py-2 text-xs font-semibold text-[#B85A32] archival-plate-shadow"
            >
              <span>{mismatchMessage}</span>
              <button
                type="button"
                onClick={onDismissMismatch}
                aria-label="Dismiss message"
                className="text-[#635B52] hover:text-[#231F1C] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {mergeBurst && (
          <div
            key={`burst-${mergeBurst.id}`}
            data-testid="merge-burst"
            className="animate-merge-burst pointer-events-none absolute z-30 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#B8862D] bg-[#F5ECD7]/45"
            style={{
              left: `${mergeBurst.xPercent}%`,
              top: `${mergeBurst.yPercent}%`,
            }}
          />
        )}

        {confetti && (
          <div
            key={confetti.id}
            className="pointer-events-none absolute z-30"
            style={{ left: `${confetti.xPercent}%`, top: `${confetti.yPercent}%` }}
          >
            {CONFETTI_OFFSETS.map((piece, idx) => (
              <span
                key={idx}
                className="confetti-piece absolute h-2.5 w-2.5 rounded-sm"
                style={
                  {
                    backgroundColor: piece.color,
                    '--tx': piece.tx,
                    '--ty': piece.ty,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {state.workspaceItems.map((item) => {
          const organism =
            item.kind === 'organism' ? ORGANISM_BY_ID.get(item.itemId) : null;
          const catalyst =
            item.kind === 'catalyst' ? CATALYST_BY_ID.get(item.itemId) : null;
          const label = organism
            ? organism.explorer.name
            : catalyst?.name ?? item.itemId;
          const branch =
            item.kind === 'organism'
              ? getBranchProgressForOrganism(
                  item.itemId,
                  state.discoveredOrganismIds
                )
              : null;
          const branchComplete = Boolean(
            branch && branch.total > 0 && branch.found >= branch.total
          );
          const isGrabbed = draggingId === item.instanceId;
          const isHoverTarget = hoverTargetId === item.instanceId;
          const isWiggling = wiggleInstanceIds.includes(item.instanceId);
          const isEnv = catalyst?.category === 'environment';
          const isShimmer =
            (item.kind === 'catalyst' && shimmerCatalystIds.has(item.itemId)) ||
            (item.kind === 'organism' && shimmerOrganismIds.has(item.itemId));
          const onboardPulse =
            isOnboarding &&
            (item.itemId === 'single-cell' || item.itemId === 'warm-ocean');

          const badgeTint =
            item.kind === 'organism'
              ? 'bg-[#E1EFEA] text-[#2A6F68]'
              : isEnv
              ? 'bg-[#F6E6DC] text-[#B85A32]'
              : 'bg-[#E4EDE3] text-[#466D49]';

          return (
            <div
              key={item.instanceId}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemoveItem(item.instanceId);
              }}
              style={{
                left: `${item.xPercent}%`,
                top: `${item.yPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`group absolute ${isGrabbed ? 'z-30' : 'z-10'}`}
            >
              <button
                type="button"
                onPointerDown={(e) => handlePointerDownItem(e, item)}
                onPointerMove={(e) => handlePointerMoveItem(e, item)}
                onPointerUp={(e) => handlePointerUpItem(e, item)}
                onPointerCancel={(e) => handlePointerCancelItem(e, item)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onDuplicateItem(item.instanceId);
                }}
                data-magnetic-target={isHoverTarget ? 'true' : undefined}
                title="Drag onto another tile, click to slot, double-click to duplicate, or right-click to remove"
                style={{ touchAction: 'none' }}
                className={`relative flex flex-col items-center rounded-xl border bg-[#FCF9F2] px-3 py-2 text-center select-none transition cursor-grab active:cursor-grabbing ${
                  isScientist && item.kind === 'organism'
                    ? 'border-[#2A6F68]/45'
                    : 'border-[#CFC4AE]'
                } ${isGrabbed ? 'la-item-grabbed' : 'la-item-rest'} ${
                  item.justCreated ? 'animate-merge' : ''
                } ${isWiggling ? 'animate-wiggle' : ''} ${
                  isHoverTarget ? 'scale-105 ring-2 ring-[#B8862D]' : ''
                } ${
                  onboardPulse
                    ? item.kind === 'organism'
                      ? 'animate-onboard-teal'
                      : 'animate-shimmer-ochre'
                    : ''
                } ${
                  isShimmer
                    ? item.kind === 'organism'
                      ? 'animate-onboard-teal ring-2 ring-[#2A6F68]'
                      : 'animate-shimmer-ochre ring-2 ring-[#B85A32]'
                    : ''
                }`}
              >
                <OrganismIllustration id={item.itemId} className="h-11 w-11" />
                <span className="font-ui mt-1 max-w-[112px] text-xs font-extrabold leading-tight text-[#231F1C]">
                  {label}
                </span>
                <div className="mt-1 flex items-center gap-1">
                  <span
                    className={`font-mono-spec rounded-sm px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${badgeTint}`}
                  >
                    {item.kind === 'organism'
                      ? isScientist
                        ? `CH.${ROMAN_CHAPTER[organism?.chapter ?? 1] ?? 1}`
                        : 'Lineage'
                      : catalyst?.category ?? 'Trait'}
                  </span>
                  {branch && (
                    <span
                      className={`font-mono-spec inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5 text-[9px] font-semibold ${
                        branchComplete
                          ? 'bg-[#E4EDE3] text-[#466D49]'
                          : 'bg-[#F3EDE0] text-[#635B52]'
                      }`}
                    >
                      {branchComplete && <Check className="h-2.5 w-2.5" />}
                      {branch.total > 0 ? `${branch.found}/${branch.total}` : 'Leaf'}
                    </span>
                  )}
                </div>
              </button>

              {organism && (
                <button
                  type="button"
                  aria-label="Inspect specimen"
                  title="Inspect specimen"
                  onPointerDown={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspectOrganism(organism);
                  }}
                  className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-md border border-[#CFC4AE] bg-[#FCF9F2] text-[#2A6F68] opacity-0 shadow-xs transition group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 hover:bg-[#E1EFEA] cursor-pointer"
                >
                  <Eye className="h-3 w-3" />
                </button>
              )}

              <button
                type="button"
                aria-label="Remove tile"
                title="Remove tile"
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveItem(item.instanceId);
                }}
                className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-md border border-[#CFC4AE] bg-[#FCF9F2] text-[#635B52] opacity-0 shadow-xs transition group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 hover:bg-[#F6E6DC] hover:text-[#B85A32] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Full-Canvas Discovery Celebration Overlay for New Evolutions */}
      {discoveryToast && discoveryToast.isNew && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="New Discovery Celebration"
          onClick={onDismissToast}
          className="animate-pop absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#F3EDE0]/92 p-4 text-center sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-full w-full max-w-lg flex-col items-center overflow-y-auto rounded-xl border bg-[#FCF9F2] p-5 shadow-xl ring-1 ring-inset sm:p-7 ${
              isScientist
                ? 'border-[#2A6F68]/50 ring-[#2A6F68]/30'
                : 'border-[#CFC4AE] ring-[#CFC4AE]/70'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#CFC4AE]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#CFC4AE]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#CFC4AE]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#CFC4AE]"
            />

            {/* Celebratory paper confetti accents */}
            <div className="pointer-events-none relative flex items-center justify-center">
              {CONFETTI_OFFSETS.map((piece, idx) => (
                <span
                  key={idx}
                  className="confetti-piece absolute h-3 w-3 rounded-sm"
                  style={
                    {
                      backgroundColor: piece.color,
                      '--tx': piece.tx,
                      '--ty': piece.ty,
                    } as React.CSSProperties
                  }
                />
              ))}

              <div
                className={`animate-merge flex h-24 w-24 items-center justify-center rounded-xl border border-[#CFC4AE] sm:h-28 sm:w-28 ${
                  discoveryToast.resultKind === 'organism'
                    ? 'bg-[#E1EFEA]'
                    : 'bg-[#F6E6DC]'
                }`}
              >
                <OrganismIllustration
                  id={
                    discoveryToast.resultKind === 'organism'
                      ? discoveryToast.organism!.id
                      : discoveryToast.catalyst!.id
                  }
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />
              </div>
            </div>

            {discoveryToast.resultKind === 'organism' && discoveryToast.organism ? (
              <>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                  <span className="font-mono-spec rounded-md bg-[#2A6F68] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                    New Species!
                  </span>
                  <span className="font-mono-spec rounded-md border border-[#CFC4AE] bg-[#F3EDE0] px-2.5 py-0.5 text-[11px] font-semibold text-[#635B52]">
                    {isScientist
                      ? discoveryToast.organism.scientist.epochAndMa
                      : `Chapter ${discoveryToast.organism.chapter}`}
                  </span>
                </div>

                <h2 className="font-ui mt-2.5 text-2xl font-extrabold tracking-tight text-[#231F1C] sm:text-3xl">
                  {discoveryToast.organism.explorer.name}
                </h2>
                <p
                  className={
                    isScientist
                      ? 'font-mono-spec mt-1 text-xs font-medium text-[#2A6F68]'
                      : 'font-ui mt-1 text-xs italic text-[#635B52]'
                  }
                >
                  {isScientist
                    ? discoveryToast.organism.scientist.cladeName
                    : discoveryToast.organism.explorer.tagline}
                </p>

                {discoveryToast.formulaLabel && (
                  <p className="font-mono-spec mt-2.5 rounded-md border border-[#CFC4AE] bg-[#F3EDE0] px-3 py-1 text-xs font-semibold text-[#635B52]">
                    {discoveryToast.formulaLabel}
                  </p>
                )}

                <p className="mt-3.5 rounded-lg border border-[#2A6F68]/25 bg-[#E1EFEA]/55 p-3.5 text-sm leading-relaxed text-[#231F1C]">
                  {isScientist
                    ? `${discoveryToast.organism.scientist.synapomorphy}. ${discoveryToast.organism.scientist.scienceCheck}`
                    : discoveryToast.organism.explorer.story}
                </p>

                {(discoveryToast.unlockedChapterNotice ||
                  discoveryToast.completedQuests.length > 0) && (
                  <div className="mt-3 rounded-md border border-[#B85A32]/30 bg-[#F6E6DC] px-3.5 py-1.5 text-xs font-bold text-[#B85A32]">
                    {discoveryToast.unlockedChapterNotice ??
                      `Quest Complete: ${discoveryToast.completedQuests.join(', ')} (+2 Sparks!)`}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onInspectOrganism(discoveryToast.organism!)}
                    className="rounded-lg border border-[#2A6F68] bg-[#FCF9F2] px-4 py-2 text-xs font-bold text-[#2A6F68] transition hover:bg-[#E1EFEA] sm:text-sm cursor-pointer"
                  >
                    Inspect Card
                  </button>
                  <button
                    type="button"
                    onClick={onDismissToast}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A6F68] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#225953] sm:text-sm cursor-pointer"
                  >
                    <span>Keep Evolving!</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              discoveryToast.catalyst && (
                <>
                  <span className="font-mono-spec mt-3.5 rounded-md bg-[#B85A32] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                    New Habitat / Trait!
                  </span>
                  <h2 className="font-ui mt-2.5 text-2xl font-extrabold tracking-tight text-[#231F1C] sm:text-3xl">
                    {discoveryToast.catalyst.name}
                  </h2>
                  {discoveryToast.formulaLabel && (
                    <p className="font-mono-spec mt-2 rounded-md border border-[#CFC4AE] bg-[#F3EDE0] px-3 py-1 text-xs font-semibold text-[#635B52]">
                      {discoveryToast.formulaLabel}
                    </p>
                  )}
                  <p className="mt-3.5 rounded-lg border border-[#B85A32]/25 bg-[#F6E6DC]/65 p-3.5 text-sm leading-relaxed text-[#231F1C]">
                    {isScientist
                      ? discoveryToast.catalyst.scientistNote
                      : discoveryToast.catalyst.explorerHint}
                  </p>
                  <button
                    type="button"
                    onClick={onDismissToast}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#B85A32] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#9c4927] sm:text-sm cursor-pointer"
                  >
                    <span>Keep Evolving!</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* Compact Repeat Toast Banner for Already-Discovered Combinations */}
      {discoveryToast && !discoveryToast.isNew && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop relative z-20 mx-auto mb-2.5 w-full max-w-xl rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-3 archival-plate-shadow"
        >
          {discoveryToast.resultKind === 'organism' && discoveryToast.organism ? (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE]/70 bg-[#E1EFEA]">
                  <OrganismIllustration
                    id={discoveryToast.organism.id}
                    className="h-9 w-9"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-spec rounded-sm bg-[#E1EFEA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2A6F68]">
                      Evolved
                    </span>
                    <h3 className="font-ui text-base font-extrabold text-[#231F1C]">
                      {discoveryToast.organism.explorer.name}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#635B52]">
                    {discoveryToast.organism.explorer.story}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onInspectOrganism(discoveryToast.organism!)}
                  className="rounded-lg bg-[#2A6F68] px-3 py-1 text-xs font-bold text-white hover:bg-[#225953] cursor-pointer"
                >
                  Inspect Card
                </button>
                <button
                  type="button"
                  onClick={onDismissToast}
                  aria-label="Close discovery toast"
                  className="rounded-lg p-1 text-[#635B52] hover:bg-[#E7DEC9] hover:text-[#231F1C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            discoveryToast.catalyst && (
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE]/70 bg-[#F6E6DC]">
                    <OrganismIllustration
                      id={discoveryToast.catalyst.id}
                      className="h-9 w-9"
                    />
                  </div>
                  <div>
                    <span className="font-mono-spec rounded-sm bg-[#F6E6DC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#B85A32]">
                      Synthesized
                    </span>
                    <h3 className="font-ui text-base font-extrabold text-[#231F1C]">
                      {discoveryToast.catalyst.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissToast}
                  aria-label="Close discovery toast"
                  className="rounded-lg p-1 text-[#635B52] hover:bg-[#E7DEC9] hover:text-[#231F1C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )
          )}
        </div>
      )}

      {/* Bottom Bar: Archival Utility Tray + Flexible 2-Slot Quick-Combine Dock */}
      <footer className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#CFC4AE]/70 pt-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCleanUpBoard}
            title="Clean Up Board"
            aria-label="Clean Up Board"
            className="la-item-rest flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] text-[#231F1C] cursor-pointer"
          >
            <Eraser className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onUseHintSpark}
            title="Hint Spark (Spend 1 Spark — Shortcut: H)"
            aria-label={`Hint Spark (${state.sparks} available)`}
            className="la-item-rest relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] text-[#B85A32] cursor-pointer"
          >
            <Lightbulb className="h-4 w-4" />
            <span className="font-mono-spec absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-md border border-[#FCF9F2] bg-[#B85A32] px-1 text-[10px] font-semibold text-white">
              {state.sparks}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenTreeOfLife}
            title="Tree of Life"
            aria-label="Tree of Life"
            className="la-item-rest flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] text-[#2A6F68] cursor-pointer"
          >
            <GitBranch className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenEncyclopedia}
            title="Encyclopedia & Field Quests"
            aria-label="Encyclopedia & Field Quests"
            className="la-item-rest flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] text-[#466D49] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
          </button>
        </div>

        {/* Flexible 2-Slot Quick-Combine Dock */}
        <div
          aria-label="Quick Combine Dock"
          className={`flex items-center gap-2 rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] px-2.5 py-1.5 archival-plate-shadow ${
            wiggleDock ? 'animate-wiggle' : ''
          }`}
        >
          <button
            type="button"
            onClick={onClearSlot1}
            aria-label={
              slot1Meta
                ? `Clear ${slot1Meta.label} from Slot 1`
                : 'Slot 1: Pick any item'
            }
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              slot1Meta
                ? slot1Meta.kind === 'organism'
                  ? 'border-[#2A6F68]/35 bg-[#E1EFEA] text-[#2A6F68] cursor-pointer'
                  : 'border-[#B85A32]/35 bg-[#F6E6DC] text-[#B85A32] cursor-pointer'
                : 'border-[#CFC4AE]/70 bg-[#F3EDE0] text-[#635B52]'
            }`}
          >
            {slot1Meta ? (
              <>
                <OrganismIllustration id={slot1Meta.id} className="h-5 w-5" />
                <span>{slot1Meta.label}</span>
                <X className="h-3 w-3" />
              </>
            ) : (
              <span>1. Pick First</span>
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePinSlot1}
            aria-label="Pin Slot 1"
            aria-pressed={pinSlot1}
            title="Keep Slot 1 pinned across combines"
            className={`flex h-6 w-6 items-center justify-center rounded-md border transition cursor-pointer ${
              pinSlot1
                ? 'border-[#B8862D] bg-[#F5ECD7] text-[#B8862D]'
                : 'border-[#CFC4AE]/70 bg-[#F3EDE0] text-[#635B52] hover:text-[#231F1C]'
            }`}
          >
            <Pin className="h-3 w-3" />
          </button>

          <span className="font-mono-spec text-sm font-semibold text-[#635B52]">+</span>

          <button
            type="button"
            onClick={onClearSlot2}
            aria-label={
              slot2Meta
                ? `Clear ${slot2Meta.label} from Slot 2`
                : 'Slot 2: Pick second item'
            }
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              slot2Meta
                ? 'border-[#B85A32]/35 bg-[#F6E6DC] text-[#B85A32] cursor-pointer'
                : slot1Meta !== null && slot2Meta === null
                ? 'animate-pulse border-[#B8862D] ring-2 ring-[#B8862D]/70 bg-[#F5ECD7]/70 text-[#231F1C]'
                : 'border-[#CFC4AE]/70 bg-[#F3EDE0] text-[#635B52]'
            }`}
          >
            {slot2Meta ? (
              <>
                <OrganismIllustration id={slot2Meta.id} className="h-5 w-5" />
                <span>{slot2Meta.label}</span>
                <X className="h-3 w-3" />
              </>
            ) : (
              <span>2. Combine With</span>
            )}
          </button>
        </div>
      </footer>
    </section>
  );
}
