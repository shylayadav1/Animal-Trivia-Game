import { useState } from 'react';
import { BookOpen, GitBranch, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { FIELD_QUESTS, ORGANISMS } from '../data/evolutionData';

export interface EvolutionCompleteModalProps {
  completedQuestIds: string[];
  sparks: number;
  onViewTreeOfLife: () => void;
  onOpenEncyclopedia: () => void;
  onResetJournal: () => void;
  onClose: () => void;
}

export function EvolutionCompleteModal({
  completedQuestIds,
  sparks,
  onViewTreeOfLife,
  onOpenEncyclopedia,
  onResetJournal,
  onClose,
}: EvolutionCompleteModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Evolution Complete!"
      className="fixed inset-0 z-[45] flex items-center justify-center bg-[#231F1C]/55 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-6 text-center shadow-xl ring-1 ring-inset ring-[#CFC4AE]/70 sm:p-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#CFC4AE]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#CFC4AE]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#CFC4AE]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#CFC4AE]"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Evolution Complete"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] text-[#231F1C] transition hover:bg-[#E7DEC9] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl border border-[#B8862D]/50 bg-[#F5ECD7] text-[#B8862D] shadow-xs">
          <Trophy className="h-8 w-8" />
        </div>

        <p className="font-mono-spec mt-4 inline-block rounded-md border border-[#B8862D]/35 bg-[#F5ECD7] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#8C641D]">
          ARCHIVE SEAL · FULL MONOGRAPH COMPLETE
        </p>

        <h2 className="font-ui mt-2.5 text-3xl font-extrabold tracking-tight text-[#231F1C]">
          Evolution Complete!
        </h2>

        <p className="font-ui mt-2 text-sm italic leading-relaxed text-[#635B52]">
          Every lineage from the earliest single cell to modern marvels is now documented in your cabinet.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] p-3">
            <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
              Lineages
            </p>
            <p className="font-mono-spec mt-1 text-xs font-semibold text-[#2A6F68] sm:text-sm">
              {ORGANISMS.length} / {ORGANISMS.length} Species
            </p>
          </div>
          <div className="rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] p-3">
            <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
              Quests
            </p>
            <p className="font-mono-spec mt-1 text-xs font-semibold text-[#466D49] sm:text-sm">
              {completedQuestIds.length} / {FIELD_QUESTS.length} Field Quests
            </p>
          </div>
          <div className="rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] p-3">
            <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
              Reserve
            </p>
            <p className="font-mono-spec mt-1 inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#B85A32] sm:text-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {sparks} Sparks
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onViewTreeOfLife}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A6F68] bg-[#E1EFEA] px-4 py-2 text-xs font-bold text-[#2A6F68] transition hover:bg-[#d2e7df] sm:text-sm cursor-pointer"
          >
            <GitBranch className="h-4 w-4" />
            <span>View Tree of Life</span>
          </button>

          <button
            type="button"
            onClick={onOpenEncyclopedia}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#466D49] bg-[#E4EDE3] px-4 py-2 text-xs font-bold text-[#466D49] transition hover:bg-[#d7e5d6] sm:text-sm cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>Open Encyclopedia</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A6F68] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#225953] sm:text-sm cursor-pointer"
          >
            <span>Keep Exploring</span>
          </button>
        </div>

        <div className="mt-5 border-t border-dashed border-[#CFC4AE] pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] px-3 py-1.5 text-xs font-semibold text-[#635B52] transition hover:border-[#B85A32]/50 hover:text-[#B85A32] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Journal</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-[#B85A32]">
                Start a fresh evolutionary journal?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetJournal();
                }}
                className="rounded-lg bg-[#B85A32] px-3 py-1 text-xs font-bold text-white hover:bg-[#9c4927] cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-3 py-1 text-xs font-semibold text-[#635B52] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
