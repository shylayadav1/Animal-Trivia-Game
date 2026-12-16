import { CheckCircle2, Compass, FlaskConical, Ruler, Utensils, X } from 'lucide-react';
import {
  CATALYST_BY_ID,
  CHAPTERS,
  getBranchProgressForOrganism,
  ORGANISM_BY_ID,
  Organism,
  RECIPES,
} from '../data/evolutionData';
import { ViewMode } from '../hooks/useEvolutionGame';
import { OrganismIllustration } from './OrganismIllustration';

export interface SpecimenModalProps {
  organism: Organism;
  viewMode: ViewMode;
  discoveredOrganismIds: string[];
  onToggleViewMode: (mode: ViewMode) => void;
  onClose: () => void;
}

const ROMAN_CHAPTER: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export function SpecimenDetailModal({
  organism,
  viewMode,
  discoveredOrganismIds,
  onToggleViewMode,
  onClose,
}: SpecimenModalProps) {
  const chapter = CHAPTERS.find((c) => c.id === organism.chapter);
  const branchProgress = getBranchProgressForOrganism(
    organism.id,
    discoveredOrganismIds
  );
  const recipe = RECIPES.find((r) => r.resultId === organism.id);
  const parentOrganism = recipe ? ORGANISM_BY_ID.get(recipe.organismId) : null;
  const parentCatalyst = recipe ? CATALYST_BY_ID.get(recipe.catalystId) : null;
  const isScientist = viewMode === 'scientist';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${organism.explorer.name} Field Card`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F1C]/55 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className={`animate-pop relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-xl border bg-[#FCF9F2] p-5 shadow-xl ring-1 ring-inset sm:p-6 ${
          isScientist
            ? 'border-[#2A6F68]/50 ring-[#2A6F68]/30'
            : 'border-[#CFC4AE] ring-[#CFC4AE]/70'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Corner Registration Ticks */}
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

        {/* Accession Strip */}
        <div className="mb-3 flex items-center justify-between border-b border-dashed border-[#CFC4AE] pb-2">
          <span className="font-mono-spec text-[10px] font-semibold uppercase tracking-widest text-[#635B52]">
            SPECIMEN PLATE · CH. {ROMAN_CHAPTER[organism.chapter] ?? organism.chapter}
          </span>
          {isScientist && (
            <span className="font-mono-spec rounded-md bg-[#E1EFEA] px-2 py-0.5 text-[10px] font-semibold text-[#2A6F68]">
              {organism.scientist.epochAndMa}
            </span>
          )}
        </div>

        {/* Top Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#E1EFEA]/70 shadow-xs">
              <OrganismIllustration id={organism.id} className="h-13 w-13" />
            </div>
            <div>
              <span className="font-mono-spec inline-block rounded-md border border-[#2A6F68]/25 bg-[#E1EFEA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2A6F68]">
                {chapter?.title ?? `Chapter ${organism.chapter}`}
              </span>
              <h2 className="font-ui mt-1 text-2xl font-extrabold tracking-tight text-[#231F1C]">
                {organism.explorer.name}
              </h2>
              <p
                className={
                  isScientist
                    ? 'font-mono-spec mt-0.5 text-[11px] font-medium text-[#2A6F68]'
                    : 'font-ui mt-0.5 text-xs italic text-[#635B52]'
                }
              >
                {isScientist
                  ? `${organism.scientist.cladeName} • ${organism.scientist.epochAndMa}`
                  : organism.explorer.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close specimen card"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] text-[#231F1C] transition hover:bg-[#E7DEC9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#CFC4AE]/80 py-2.5">
          <div
            className="inline-flex rounded-lg border border-[#CFC4AE] bg-[#E7DEC9] p-0.5"
            role="group"
          >
            <button
              type="button"
              onClick={() => onToggleViewMode('explorer')}
              aria-pressed={viewMode === 'explorer'}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'explorer'
                  ? 'bg-[#FCF9F2] text-[#231F1C] shadow-xs'
                  : 'text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Explorer
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('scientist')}
              aria-pressed={viewMode === 'scientist'}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'scientist'
                  ? 'bg-[#2A6F68] text-white shadow-xs'
                  : 'text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Scientist
            </button>
          </div>

          {branchProgress.total > 0 && (
            <span className="font-mono-spec inline-flex items-center gap-1 rounded-md border border-[#466D49]/30 bg-[#E4EDE3] px-2.5 py-1 text-[11px] font-semibold text-[#466D49]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {branchProgress.found}/{branchProgress.total} branches found
            </span>
          )}
        </div>

        {/* Badges */}
        <div className="mt-3.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-lg border border-[#CFC4AE]/80 bg-[#F3EDE0] px-3 py-2">
            <Ruler className="h-4 w-4 shrink-0 text-[#2A6F68]" />
            <div>
              <span className="font-mono-spec block text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
                Scale
              </span>
              <span className="font-semibold text-[#231F1C]">
                {organism.explorer.sizeComparison}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg border border-[#CFC4AE]/80 bg-[#F3EDE0] px-3 py-2">
            <Utensils className="h-4 w-4 shrink-0 text-[#B85A32]" />
            <div>
              <span className="font-mono-spec block text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
                Diet &amp; Habitat
              </span>
              <span className="font-semibold text-[#231F1C]">
                {organism.explorer.diet} · {organism.explorer.habitat}
              </span>
            </div>
          </div>
        </div>

        {/* Story / Science */}
        {viewMode === 'explorer' ? (
          <div className="mt-3.5 rounded-lg border border-[#2A6F68]/25 bg-[#E1EFEA]/55 p-4">
            <h3 className="font-mono-spec text-[11px] font-semibold uppercase tracking-wider text-[#2A6F68]">
              Field Observation — What Happened?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#231F1C]">
              {organism.explorer.story}
            </p>
          </div>
        ) : (
          <div className="mt-3.5 space-y-2.5 rounded-lg border border-[#2A6F68]/35 bg-[#F3EDE0] p-4 text-xs">
            <div>
              <span className="font-mono-spec font-semibold uppercase tracking-wider text-[#2A6F68]">
                Defining Synapomorphy:{' '}
              </span>
              <span className="font-medium leading-relaxed text-[#231F1C]">
                {organism.scientist.synapomorphy}
              </span>
            </div>
            <div className="border-t border-dashed border-[#CFC4AE] pt-2">
              <span className="font-mono-spec font-semibold uppercase tracking-wider text-[#B85A32]">
                Science Check (Fossil Evidence):{' '}
              </span>
              <span className="font-medium leading-relaxed text-[#231F1C]">
                {organism.scientist.scienceCheck}
              </span>
            </div>
          </div>
        )}

        {/* Parent Recipe */}
        {parentOrganism && parentCatalyst && (
          <div className="font-mono-spec mt-3.5 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-[#CFC4AE] bg-[#F3EDE0]/70 px-3 py-2 text-xs font-semibold text-[#635B52]">
            <span className="text-[#2A6F68]">{parentOrganism.explorer.name}</span>
            <span>+</span>
            <span className="text-[#B85A32]">{parentCatalyst.name}</span>
            <span>=</span>
            <span className="text-[#231F1C]">{organism.explorer.name}</span>
          </div>
        )}
      </div>
    </div>
  );
}
