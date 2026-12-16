import { GitBranch, HelpCircle, X } from 'lucide-react';
import {
  CHAPTERS,
  ORGANISM_BY_ID,
  ORGANISMS,
  Organism,
} from '../data/evolutionData';
import { ViewMode } from '../hooks/useEvolutionGame';
import { OrganismIllustration } from './OrganismIllustration';

export interface TreeOfLifeModalProps {
  discoveredOrganismIds: string[];
  viewMode: ViewMode;
  onSelectOrganism: (organism: Organism) => void;
  onClose: () => void;
}

interface TreeNodeEntry {
  org: Organism;
  depthInChapter: number;
}

const ROMAN_CHAPTER: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

function orderChapterOrganismsDepthFirst(chapterOrgs: Organism[]): TreeNodeEntry[] {
  const idSet = new Set(chapterOrgs.map((o) => o.id));
  const childrenMap = new Map<string, Organism[]>();
  const roots: Organism[] = [];

  for (const org of chapterOrgs) {
    if (org.parentId && idSet.has(org.parentId)) {
      const list = childrenMap.get(org.parentId) ?? [];
      list.push(org);
      childrenMap.set(org.parentId, list);
    } else {
      roots.push(org);
    }
  }

  const ordered: TreeNodeEntry[] = [];
  const visited = new Set<string>();

  function visit(org: Organism, depth: number) {
    if (visited.has(org.id)) return;
    visited.add(org.id);
    ordered.push({ org, depthInChapter: depth });
    const children = childrenMap.get(org.id) ?? [];
    for (const child of children) {
      visit(child, depth + 1);
    }
  }

  for (const root of roots) {
    visit(root, 0);
  }

  for (const org of chapterOrgs) {
    if (!visited.has(org.id)) {
      visit(org, 0);
    }
  }

  return ordered;
}

export function TreeOfLifeModal({
  discoveredOrganismIds,
  viewMode,
  onSelectOrganism,
  onClose,
}: TreeOfLifeModalProps) {
  const discovered = new Set(discoveredOrganismIds);
  const isScientist = viewMode === 'scientist';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tree of Life Cladogram"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231F1C]/55 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`animate-pop flex max-h-[88vh] w-full max-w-4xl flex-col rounded-xl border bg-[#F3EDE0] shadow-xl ring-1 ring-inset ${
          isScientist
            ? 'border-[#2A6F68]/50 ring-[#2A6F68]/25'
            : 'border-[#CFC4AE] ring-[#CFC4AE]/70'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between rounded-t-xl border-b border-[#CFC4AE] bg-[#FCF9F2] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A6F68]/30 bg-[#E1EFEA] text-[#2A6F68]">
              <GitBranch className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-ui text-xl font-extrabold tracking-tight text-[#231F1C]">
                Tree of Life
              </h2>
              <p className="font-mono-spec text-[11px] font-medium text-[#635B52]">
                {discoveredOrganismIds.length} of {ORGANISMS.length} species mapped — click any discovered branch to inspect
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tree of Life"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] text-[#231F1C] transition hover:bg-[#E7DEC9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {CHAPTERS.map((chapter) => {
            const chapterOrgs = ORGANISMS.filter((o) => o.chapter === chapter.id);
            const orderedNodes = orderChapterOrganismsDepthFirst(chapterOrgs);
            const foundCount = chapterOrgs.filter((o) => discovered.has(o.id)).length;

            return (
              <section
                key={chapter.id}
                className="rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-4 archival-plate-shadow"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#CFC4AE] pb-2.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-spec rounded-md border border-[#CFC4AE] bg-[#F3EDE0] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#635B52]">
                        FOLIO {ROMAN_CHAPTER[chapter.id] ?? chapter.id}
                      </span>
                      <h3 className="font-ui text-base font-extrabold text-[#231F1C]">
                        {chapter.title}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#635B52]">
                      <span className="font-mono-spec text-[11px] text-[#2A6F68]">
                        {chapter.eraLabel}
                      </span>{' '}
                      · {chapter.subtitle}
                    </p>
                  </div>
                  <span className="font-mono-spec rounded-md border border-[#2A6F68]/25 bg-[#E1EFEA] px-2.5 py-0.5 text-xs font-semibold text-[#2A6F68]">
                    {foundCount}/{chapterOrgs.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {orderedNodes.map(({ org, depthInChapter }) => {
                    const isFound = discovered.has(org.id);
                    const parent = org.parentId
                      ? ORGANISM_BY_ID.get(org.parentId)
                      : null;
                    const parentKnown = !parent || discovered.has(parent.id);
                    const indentPx = Math.min(depthInChapter, 5) * 20;

                    return (
                      <div
                        key={org.id}
                        style={{ marginLeft: `${indentPx}px` }}
                        className="relative flex items-center"
                      >
                        {depthInChapter > 0 && (
                          <span
                            aria-hidden="true"
                            className="mr-2.5 inline-block h-4 w-3 shrink-0 rounded-bl-sm border-b-2 border-l-2 border-[#CFC4AE]"
                          />
                        )}

                        {!isFound ? (
                          <div className="flex flex-1 items-center gap-3 rounded-lg border border-dashed border-[#CFC4AE] bg-[#F3EDE0]/75 p-2.5 text-[#635B52]">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#E7DEC9]">
                              <HelpCircle className="h-5 w-5 text-[#635B52]" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-ui text-xs font-extrabold text-[#231F1C]/75">
                                Undiscovered Branch
                              </p>
                              <p className="font-mono-spec truncate text-[11px]">
                                {parent
                                  ? `Branches from ${
                                      parentKnown ? parent.explorer.name : '???'
                                    }`
                                  : 'Origin'}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectOrganism(org)}
                            className={`la-item-rest flex flex-1 items-center gap-3 rounded-lg border p-2.5 text-left cursor-pointer ${
                              isScientist
                                ? 'border-[#2A6F68]/35 bg-[#E1EFEA]/65 hover:bg-[#E1EFEA]'
                                : 'border-[#CFC4AE] bg-[#E1EFEA]/45 hover:bg-[#E1EFEA]/85'
                            }`}
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE]/70 bg-[#FCF9F2]">
                              <OrganismIllustration id={org.id} className="h-8 w-8" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-ui truncate text-xs font-extrabold text-[#231F1C]">
                                {org.explorer.name}
                              </p>
                              <p
                                className={
                                  isScientist
                                    ? 'font-mono-spec truncate text-[11px] font-medium text-[#2A6F68]'
                                    : 'truncate text-[11px] font-medium text-[#2A6F68]'
                                }
                              >
                                {isScientist
                                  ? org.scientist.cladeName
                                  : parent
                                  ? `from ${parent.explorer.name}`
                                  : 'Origin of Animals'}
                              </p>
                            </div>
                            {isScientist && (
                              <span className="font-mono-spec hidden shrink-0 rounded-md border border-[#CFC4AE] bg-[#FCF9F2] px-2 py-0.5 text-[10px] font-semibold text-[#635B52] sm:inline-block">
                                {org.scientist.epochAndMa}
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
