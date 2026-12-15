import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dna,
  FlaskConical,
  Lock,
  Search,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  Creature,
  CreatureGroup,
  CreatureHabitat,
  ViewMode,
} from '../types/critter';
import { SoundKind } from '../utils/sound';

export interface StickerbookPageProps {
  creatures: Creature[];
  unlockedIds: string[];
  viewMode: ViewMode;
  onPlaySound: (kind: SoundKind) => void;
}

const GROUPS: Array<'All' | CreatureGroup> = [
  'All',
  'Mammal',
  'Bird',
  'Reptile',
  'Amphibian',
  'Sea Creature',
  'Bug',
];

const HABITATS: Array<'All' | CreatureHabitat> = [
  'All',
  'Jungle',
  'Ocean',
  'Desert',
  'Arctic',
  'Forest',
  'Savanna',
];

export function StickerbookPage({
  creatures,
  unlockedIds,
  viewMode,
  onPlaySound,
}: StickerbookPageProps) {
  const [selectedGroup, setSelectedGroup] = useState<'All' | CreatureGroup>('All');
  const [selectedHabitat, setSelectedHabitat] = useState<'All' | CreatureHabitat>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnlocked, setOnlyUnlocked] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);

  const unlockedCount = useMemo(
    () => creatures.filter((c) => unlockedSet.has(c.id)).length,
    [creatures, unlockedSet]
  );

  const progressPercent =
    creatures.length > 0 ? Math.round((unlockedCount / creatures.length) * 100) : 0;

  const filteredCreatures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creatures.filter((c) => {
      if (selectedGroup !== 'All' && c.group !== selectedGroup) return false;
      if (selectedHabitat !== 'All' && c.habitat !== selectedHabitat) return false;
      if (onlyUnlocked && !unlockedSet.has(c.id)) return false;
      if (!q) return true;
      const unlocked = unlockedSet.has(c.id);
      if (!unlocked) {
        return (
          c.group.toLowerCase().includes(q) ||
          c.habitat.toLowerCase().includes(q)
        );
      }
      return (
        c.commonName.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.habitat.toLowerCase().includes(q) ||
        c.superpowerBadge.toLowerCase().includes(q) ||
        c.scientist.scientificName.toLowerCase().includes(q) ||
        c.scientist.gameTheoryConcept.toLowerCase().includes(q)
      );
    });
  }, [creatures, selectedGroup, selectedHabitat, onlyUnlocked, searchQuery, unlockedSet]);

  function handleToggleSticker(creature: Creature) {
    if (!unlockedSet.has(creature.id)) {
      onPlaySound('hit');
      return;
    }
    onPlaySound('tap');
    setExpandedId((prev) => (prev === creature.id ? null : creature.id));
  }

  return (
    <section aria-label="My Stickerbook" className="space-y-6">
      {/* NYT-Style Editorial Header & Progress */}
      <div className="rounded-xl border border-[#DFDFDF] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-editorial text-2xl font-bold text-[#121212] sm:text-3xl">
              My Stickerbook
            </h1>
            <p className="mt-1 text-sm font-medium text-[#5A5A5A]">
              {viewMode === 'scientist'
                ? 'Select any unlocked specimen to view taxonomy, game-theory mechanism, and evolutionary notes.'
                : 'Solve Creature Groups to unlock animal cards. Tap any unlocked card to read its fact & science notes.'}
            </p>
          </div>

          <div className="min-w-[220px] rounded-lg bg-[#EFEFE6] p-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5A594E]">
                Collected
              </span>
              <span className="font-editorial text-xl font-bold text-[#121212]">
                {unlockedCount} / {creatures.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={unlockedCount}
              aria-valuemin={0}
              aria-valuemax={creatures.length}
              aria-label="Stickerbook collection progress"
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white"
            >
              <div
                className="h-full rounded-full bg-[#A0C35A] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-right text-xs font-semibold text-[#5A594E]">
              {progressPercent}% Complete
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-5 space-y-3 border-t border-[#EAEAEA] pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#767676]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search unlocked critters, habitats, or traits..."
                aria-label="Search stickerbook"
                className="w-full rounded-full border border-[#D4D4D4] bg-white py-2 pr-4 pl-10 text-sm font-medium text-[#121212] placeholder:text-[#8C8C84] focus:border-[#121212] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onPlaySound('tap');
                setOnlyUnlocked((prev) => !prev);
              }}
              aria-pressed={onlyUnlocked}
              className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                onlyUnlocked
                  ? 'border-[#121212] bg-[#121212] text-white'
                  : 'border-[#D4D4D4] bg-white text-[#121212] hover:border-[#121212]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Unlocked Only ({unlockedCount})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-[#767676]">
              Group:
            </span>
            {GROUPS.map((group) => {
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setSelectedGroup(group);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-[#E2E2E2] bg-[#F7F7F5] text-[#5A5A5A] hover:border-[#121212] hover:text-[#121212]'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-[#767676]">
              Habitat:
            </span>
            {HABITATS.map((habitat) => {
              const active = selectedHabitat === habitat;
              return (
                <button
                  key={habitat}
                  type="button"
                  onClick={() => {
                    onPlaySound('tap');
                    setSelectedHabitat(habitat);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[#121212] bg-[#121212] text-white'
                      : 'border-[#E2E2E2] bg-[#F7F7F5] text-[#5A5A5A] hover:border-[#121212] hover:text-[#121212]'
                  }`}
                >
                  {habitat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticker Grid */}
      {filteredCreatures.length === 0 ? (
        <div className="rounded-xl border border-[#DFDFDF] bg-[#FAFAFA] p-8 text-center">
          <p className="font-editorial text-lg font-bold text-[#121212]">
            No stickers match those filters.
          </p>
          <p className="mt-1 text-sm text-[#666666]">
            Try clearing your search or choosing &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCreatures.map((creature) => {
            const isUnlocked = unlockedSet.has(creature.id);
            const isExpanded = isUnlocked && expandedId === creature.id;

            if (!isUnlocked) {
              return (
                <div
                  key={creature.id}
                  data-testid={`sticker-locked-${creature.id}`}
                  className="flex flex-col justify-between rounded-xl border border-dashed border-[#D4D4D4] bg-[#FAFAFA] p-4 text-[#767676]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5A594E]">
                      {creature.group}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C8C84]">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  </div>

                  <div className="my-4 flex flex-col items-center text-center">
                    <div
                      aria-hidden="true"
                      className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#EFEFE6] text-3xl brightness-0 opacity-20 select-none"
                    >
                      {creature.emoji}
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#5A5A5A]">
                      ??? Mystery Sticker
                    </p>
                    <p className="text-xs text-[#767676]">
                      {creature.habitat} · {creature.size}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#F0F0EC] px-3 py-1.5 text-center text-[11px] font-medium text-[#666666]">
                    Solve Creature Groups to unlock
                  </div>
                </div>
              );
            }

            return (
              <div
                key={creature.id}
                data-testid={`sticker-unlocked-${creature.id}`}
                className={`animate-pop flex flex-col rounded-xl border bg-white transition ${
                  isExpanded
                    ? 'border-[#121212] ring-1 ring-[#121212]'
                    : 'border-[#DFDFDF] hover:border-[#121212]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleSticker(creature)}
                  aria-expanded={isExpanded}
                  className="flex w-full flex-col p-4 text-left focus:outline-none cursor-pointer"
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <span className="rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5A594E]">
                      {creature.group}
                    </span>
                    <span className="rounded-full border border-[#E2E2E2] px-2.5 py-0.5 text-[11px] font-semibold text-[#5A5A5A]">
                      {creature.superpowerBadge}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[#EFEFE6] text-3xl">
                      {creature.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-base font-bold text-[#121212]">
                        {creature.commonName}
                      </h2>
                      {viewMode === 'scientist' && (
                        <p className="truncate text-xs italic text-[#5A5A5A]">
                          {creature.scientist.scientificName}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs font-medium text-[#666666]">
                        {creature.habitat} · {creature.diet} · {creature.size}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F0F0] pt-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5A5A5A]">
                      <span className="inline-flex items-center gap-0.5">
                        <Zap className="h-3 w-3" />
                        {creature.stats.energyCost}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Swords className="h-3 w-3" />
                        {creature.stats.power}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Shield className="h-3 w-3" />
                        {creature.stats.shield}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#121212]">
                      {isExpanded ? (
                        <>
                          Hide <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Details <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div
                    data-testid={`sticker-details-${creature.id}`}
                    className="animate-pop space-y-2.5 border-t border-[#EAEAEA] bg-[#FAFAFA] p-4 rounded-b-xl"
                  >
                    <div className="rounded-lg bg-[#F9DF6D]/45 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#121212]/70">
                        Explorer Fun Fact
                      </p>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-[#121212]">
                        {creature.funFact}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#E2E2E2] bg-white p-3 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A5A5A]">
                        <FlaskConical className="h-3.5 w-3.5" />
                        Scientist Deep Dive
                      </div>

                      <div className="space-y-1 text-xs">
                        <div>
                          <span className="font-semibold text-[#121212]">
                            Scientific Name:{' '}
                          </span>
                          <span className="italic text-[#444444]">
                            {creature.scientist.scientificName}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#121212]">
                            Order &amp; Family:{' '}
                          </span>
                          <span className="text-[#444444]">
                            {creature.scientist.taxonomicOrderAndFamily}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 rounded-md bg-[#EFEFE6] px-2.5 py-1.5">
                          <Dna className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#121212]" />
                          <div>
                            <span className="font-semibold text-[#121212]">
                              Game Theory:{' '}
                            </span>
                            <span className="font-medium text-[#333333]">
                              {creature.scientist.gameTheoryConcept}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-[#444444]">
                        {creature.scientist.evolutionaryExplanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
