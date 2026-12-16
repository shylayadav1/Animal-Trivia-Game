import { useMemo, useState } from 'react';
import { Check, Plus, Search, Sparkles, Star, X } from 'lucide-react';
import {
  CATALYST_BY_ID,
  Catalyst,
  ChapterId,
  CHAPTERS,
  getBranchProgressForOrganism,
  ORGANISM_BY_ID,
  Organism,
} from '../data/evolutionData';
import { ActiveHint, ViewMode, WorkspaceItemKind } from '../hooks/useEvolutionGame';
import { OrganismIllustration } from './OrganismIllustration';

export type LibraryFilterTab = 'all' | 'organisms' | 'catalysts';
export type LibrarySortMode = 'discovery' | 'az' | 'open';

export interface DiscoveryLibraryProps {
  discoveredOrganismIds: string[];
  unlockedCatalystIds: string[];
  slot1: { itemId: string; kind: WorkspaceItemKind } | null;
  viewMode: ViewMode;
  activeHint: ActiveHint | null;
  activeQuestTargetIds?: Set<string>;
  shimmerOrganismIds: Set<string>;
  shimmerCatalystIds: Set<string>;
  onSelectItem: (itemId: string, kind: WorkspaceItemKind) => void;
  onSpawnToBoard: (itemId: string, kind: WorkspaceItemKind) => void;
}

const ROMAN_CHAPTER: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export function DiscoveryLibrary({
  discoveredOrganismIds,
  unlockedCatalystIds,
  slot1,
  viewMode,
  activeHint,
  activeQuestTargetIds,
  shimmerOrganismIds,
  shimmerCatalystIds,
  onSelectItem,
  onSpawnToBoard,
}: DiscoveryLibraryProps) {
  const [filterTab, setFilterTab] = useState<LibraryFilterTab>('all');
  const [eraFilter, setEraFilter] = useState<'all' | ChapterId>('all');
  const [onlyOpenBranches, setOnlyOpenBranches] = useState(false);
  const [sortMode, setSortMode] = useState<LibrarySortMode>('discovery');
  const [query, setQuery] = useState('');
  const [hoveredCatalystId, setHoveredCatalystId] = useState<string | null>(null);

  const isScientist = viewMode === 'scientist';

  const organisms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = discoveredOrganismIds
      .map((id) => ORGANISM_BY_ID.get(id))
      .filter((o): o is Organism => Boolean(o))
      .filter((o) => {
        if (eraFilter !== 'all' && o.chapter !== eraFilter) return false;
        if (onlyOpenBranches) {
          const prog = getBranchProgressForOrganism(o.id, discoveredOrganismIds);
          if (prog.total === 0 || prog.found >= prog.total) return false;
        }
        if (q && !o.explorer.name.toLowerCase().includes(q)) return false;
        return true;
      });

    if (sortMode === 'az') {
      return [...list].sort((a, b) =>
        a.explorer.name.localeCompare(b.explorer.name)
      );
    }

    if (sortMode === 'open') {
      return [...list].sort((a, b) => {
        const progA = getBranchProgressForOrganism(a.id, discoveredOrganismIds);
        const progB = getBranchProgressForOrganism(b.id, discoveredOrganismIds);
        const openA = progA.total - progA.found;
        const openB = progB.total - progB.found;
        if (openA > 0 && openB <= 0) return -1;
        if (openB > 0 && openA <= 0) return 1;
        if (openA !== openB) return openB - openA;
        return 0;
      });
    }

    return list;
  }, [discoveredOrganismIds, eraFilter, onlyOpenBranches, query, sortMode]);

  const catalysts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = unlockedCatalystIds
      .map((id) => CATALYST_BY_ID.get(id))
      .filter((c): c is Catalyst => Boolean(c))
      .filter((c) => {
        if (eraFilter !== 'all' && c.chapter !== eraFilter) return false;
        if (q && !c.name.toLowerCase().includes(q)) return false;
        return true;
      });

    if (sortMode === 'az') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [unlockedCatalystIds, eraFilter, query, sortMode]);

  const visibleCount =
    (filterTab !== 'catalysts' ? organisms.length : 0) +
    (filterTab !== 'organisms' ? catalysts.length : 0);

  const isOnboarding = discoveredOrganismIds.length === 1;
  const hoveredCatalyst = hoveredCatalystId
    ? CATALYST_BY_ID.get(hoveredCatalystId) ?? null
    : null;

  function resetFilters() {
    setQuery('');
    setFilterTab('all');
    setEraFilter('all');
    setOnlyOpenBranches(false);
  }

  return (
    <aside
      aria-label="Discovery Library"
      className={`flex h-full flex-col border-t border-[#CFC4AE] bg-[#E7DEC9] lg:border-t-0 lg:border-l ${
        isScientist ? 'lg:border-l-[#2A6F68]/45' : ''
      }`}
    >
      {/* Library Header & Search */}
      <div className="space-y-2.5 border-b border-[#CFC4AE] bg-[#E7DEC9] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-spec block text-[9px] font-semibold uppercase tracking-widest text-[#635B52]">
              SPECIMEN DRAWER
            </span>
            <h2 className="font-ui text-base font-extrabold leading-tight tracking-tight text-[#231F1C]">
              Discovery Library
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Sort library"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as LibrarySortMode)}
              className="rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-2 py-1 text-[11px] font-semibold text-[#231F1C] focus:border-[#2A6F68] focus:outline-none cursor-pointer"
            >
              <option value="discovery">Discovery</option>
              <option value="az">A–Z</option>
              <option value="open">Open First</option>
            </select>
            <select
              aria-label="Filter by Era"
              value={eraFilter}
              onChange={(e) => {
                const val = e.target.value;
                setEraFilter(val === 'all' ? 'all' : (Number(val) as ChapterId));
              }}
              className="font-mono-spec rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-2 py-1 text-[11px] font-semibold text-[#231F1C] focus:border-[#2A6F68] focus:outline-none cursor-pointer"
            >
              <option value="all">All Eras</option>
              {CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch. {ch.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#635B52]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search specimens or traits..."
            aria-label="Search library"
            className="w-full rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] py-1.5 pr-8 pl-8 text-xs font-medium text-[#231F1C] placeholder:text-[#635B52] focus:border-[#2A6F68] focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              title="Clear search"
              className="absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-[#635B52] hover:bg-[#E7DEC9] hover:text-[#231F1C] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'organisms', label: 'Creatures' },
              { id: 'catalysts', label: 'Habitats & Traits' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              aria-pressed={filterTab === tab.id}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                filterTab === tab.id
                  ? 'border-[#231F1C] bg-[#231F1C] text-[#FCF9F2]'
                  : 'border-[#CFC4AE] bg-[#FCF9F2]/75 text-[#635B52] hover:bg-[#FCF9F2] hover:text-[#231F1C]'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOnlyOpenBranches((prev) => !prev)}
            aria-pressed={onlyOpenBranches}
            title="Show only creatures with undiscovered branches"
            className={`ml-auto inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
              onlyOpenBranches
                ? 'border-[#2A6F68] bg-[#2A6F68] text-white'
                : 'border-[#CFC4AE] bg-[#FCF9F2]/75 text-[#635B52] hover:bg-[#FCF9F2] hover:text-[#231F1C]'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Open</span>
          </button>
        </div>
      </div>

      {/* Scrollable Element List */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {visibleCount === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-6 text-center archival-plate-shadow">
            <p className="font-ui text-sm font-extrabold text-[#231F1C]">
              No matching specimens or traits.
            </p>
            <p className="mt-1 text-xs text-[#635B52]">
              Try clearing your search or widening your era filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 rounded-lg bg-[#2A6F68] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#225953] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {filterTab !== 'catalysts' && (
              <section aria-label="Unlocked Creatures">
                <div className="mb-2 flex items-center justify-between border-b border-[#CFC4AE]/80 pb-1">
                  <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-widest text-[#2A6F68]">
                    Lineages
                  </p>
                  <span className="font-mono-spec text-[10px] font-semibold text-[#635B52]">
                    {organisms.length}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {organisms.map((org) => {
                    const branch = getBranchProgressForOrganism(
                      org.id,
                      discoveredOrganismIds
                    );
                    const complete = branch.total > 0 && branch.found >= branch.total;
                    const leaf = branch.total === 0;
                    const isSelected =
                      slot1?.kind === 'organism' && slot1.itemId === org.id;
                    const isHinted = activeHint?.organismId === org.id;
                    const isShimmer = shimmerOrganismIds.has(org.id);
                    const onboardGlow = isOnboarding && org.id === 'single-cell';
                    const isQuestTarget = Boolean(activeQuestTargetIds?.has(org.id));

                    return (
                      <div
                        key={org.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            'application/cladecraft',
                            JSON.stringify({ itemId: org.id, kind: 'organism' })
                          );
                        }}
                        className={`group relative flex flex-col items-center rounded-xl border p-2.5 text-center transition archival-plate-shadow ${
                          isSelected
                            ? 'border-[#2A6F68] bg-[#E1EFEA] ring-2 ring-[#2A6F68]'
                            : isHinted || isShimmer || onboardGlow
                            ? 'animate-onboard-teal border-[#2A6F68] bg-[#FCF9F2] ring-2 ring-[#2A6F68]'
                            : complete || leaf
                            ? 'border-[#CFC4AE]/80 bg-[#FCF9F2]/80 opacity-85 hover:opacity-100'
                            : isScientist
                            ? 'border-[#2A6F68]/35 bg-[#FCF9F2] hover:border-[#2A6F68] hover:bg-[#E1EFEA]/45'
                            : 'border-[#CFC4AE] bg-[#FCF9F2] hover:border-[#2A6F68]/60 hover:bg-[#E1EFEA]/40'
                        }`}
                      >
                        {isQuestTarget && (
                          <span
                            aria-hidden="true"
                            title="Active Quest Target"
                            className="absolute top-1.5 left-1.5 flex h-4 w-4 items-center justify-center rounded-md border border-[#B8862D]/40 bg-[#F5ECD7] text-[#B8862D]"
                          >
                            <Star className="h-2.5 w-2.5 fill-current" />
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectItem(org.id, 'organism')}
                          className="flex w-full flex-col items-center cursor-pointer focus:outline-none"
                        >
                          <OrganismIllustration id={org.id} className="h-11 w-11" />
                          <span className="font-ui mt-1.5 text-xs font-extrabold leading-tight text-[#231F1C]">
                            {org.explorer.name}
                          </span>
                        </button>

                        <div
                          aria-hidden="true"
                          className="mt-1 flex flex-wrap items-center justify-center gap-1"
                        >
                          {isScientist && (
                            <span className="font-mono-spec rounded-sm bg-[#F3EDE0] px-1.5 py-0.5 text-[9px] font-medium text-[#2A6F68]">
                              CH.{ROMAN_CHAPTER[org.chapter] ?? org.chapter}
                            </span>
                          )}
                          {branch.total > 0 && (
                            <span
                              className={`font-mono-spec inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold ${
                                complete
                                  ? 'bg-[#E4EDE3] text-[#466D49]'
                                  : 'bg-[#E1EFEA] text-[#2A6F68]'
                              }`}
                            >
                              {complete && <Check className="h-2.5 w-2.5" />}
                              {branch.found}/{branch.total}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSpawnToBoard(org.id, 'organism');
                          }}
                          aria-label={`Place ${org.explorer.name} on canvas`}
                          title="Place on canvas"
                          className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-md border border-[#2A6F68]/25 bg-[#E1EFEA] text-[#2A6F68] opacity-60 transition group-hover:opacity-100 focus:opacity-100 hover:bg-[#2A6F68] hover:text-white cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {filterTab !== 'organisms' && (
              <section aria-label="Habitats and Traits">
                <div className="mb-2 flex items-center justify-between border-b border-[#CFC4AE]/80 pb-1">
                  <p className="font-mono-spec text-[10px] font-semibold uppercase tracking-widest text-[#B85A32]">
                    Habitats &amp; Traits
                  </p>
                  <span className="font-mono-spec text-[10px] font-semibold text-[#635B52]">
                    {catalysts.length}
                  </span>
                </div>
                {hoveredCatalyst && (
                  <div
                    role="note"
                    className="mb-2 rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-3 py-2 text-[11px] font-medium text-[#231F1C] archival-plate-shadow"
                  >
                    <span className="font-bold text-[#B85A32]">
                      {hoveredCatalyst.name}:{' '}
                    </span>
                    <span className={isScientist ? 'font-mono-spec text-[10px]' : ''}>
                      {isScientist
                        ? hoveredCatalyst.scientistNote
                        : hoveredCatalyst.explorerHint}
                    </span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {catalysts.map((cat) => {
                    const isEnv = cat.category === 'environment';
                    const isSelected =
                      slot1?.kind === 'catalyst' && slot1.itemId === cat.id;
                    const isHinted = activeHint?.catalystId === cat.id;
                    const isShimmer = shimmerCatalystIds.has(cat.id);
                    const onboardGlow = isOnboarding && cat.id === 'warm-ocean';
                    const hintTooltip = isScientist
                      ? cat.scientistNote
                      : cat.explorerHint;

                    const tintBg = isEnv ? 'bg-[#F6E6DC]' : 'bg-[#E4EDE3]';
                    const accentText = isEnv ? 'text-[#B85A32]' : 'text-[#466D49]';
                    const ringClass = isEnv ? 'ring-[#B85A32]' : 'ring-[#466D49]';
                    const borderClass = isEnv
                      ? 'border-[#B85A32]/50'
                      : 'border-[#466D49]/50';

                    return (
                      <div
                        key={cat.id}
                        draggable
                        title={hintTooltip}
                        onMouseEnter={() => setHoveredCatalystId(cat.id)}
                        onMouseLeave={() =>
                          setHoveredCatalystId((prev) =>
                            prev === cat.id ? null : prev
                          )
                        }
                        onFocus={() => setHoveredCatalystId(cat.id)}
                        onBlur={() =>
                          setHoveredCatalystId((prev) =>
                            prev === cat.id ? null : prev
                          )
                        }
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            'application/cladecraft',
                            JSON.stringify({ itemId: cat.id, kind: 'catalyst' })
                          );
                        }}
                        className={`group relative flex flex-col items-center rounded-xl border p-2.5 text-center transition archival-plate-shadow ${
                          isSelected
                            ? `${tintBg} ${borderClass} ring-2 ${ringClass}`
                            : isHinted || isShimmer || onboardGlow
                            ? `animate-shimmer-ochre ${borderClass} bg-[#FCF9F2] ring-2 ${ringClass}`
                            : 'border-[#CFC4AE] bg-[#FCF9F2] hover:border-[#B85A32]/50 hover:bg-[#F6E6DC]/35'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectItem(cat.id, 'catalyst')}
                          className="flex w-full flex-col items-center cursor-pointer focus:outline-none"
                        >
                          <OrganismIllustration id={cat.id} className="h-11 w-11" />
                          <span className="font-ui mt-1.5 text-xs font-extrabold leading-tight text-[#231F1C]">
                            {cat.name}
                          </span>
                          <span
                            className={`font-mono-spec mt-0.5 text-[9px] font-semibold uppercase tracking-wider ${accentText}`}
                          >
                            {cat.category}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSpawnToBoard(cat.id, 'catalyst');
                          }}
                          aria-label={`Place ${cat.name} on canvas`}
                          title="Place on canvas"
                          className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-md border border-[#CFC4AE]/70 ${tintBg} ${accentText} opacity-60 transition group-hover:opacity-100 focus:opacity-100 cursor-pointer`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
