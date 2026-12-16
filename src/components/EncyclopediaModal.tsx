import { useState } from 'react';
import { BookOpen, CheckCircle2, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import {
  CHAPTERS,
  FIELD_QUESTS,
  ORGANISM_BY_ID,
  ORGANISMS,
  Organism,
} from '../data/evolutionData';
import { ViewMode } from '../hooks/useEvolutionGame';
import { OrganismIllustration } from './OrganismIllustration';

export interface EncyclopediaModalProps {
  discoveredOrganismIds: string[];
  completedQuestIds: string[];
  sparks: number;
  viewMode: ViewMode;
  onSelectOrganism: (organism: Organism) => void;
  onResetJournal: () => void;
  onClose: () => void;
}

const ROMAN_CHAPTER: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

export function EncyclopediaModal({
  discoveredOrganismIds,
  completedQuestIds,
  sparks,
  viewMode,
  onSelectOrganism,
  onResetJournal,
  onClose,
}: EncyclopediaModalProps) {
  const [activeTab, setActiveTab] = useState<'species' | 'quests'>('quests');
  const [confirmReset, setConfirmReset] = useState(false);

  const discovered = new Set(discoveredOrganismIds);
  const completedQuests = new Set(completedQuestIds);
  const totalPct = Math.round((discoveredOrganismIds.length / ORGANISMS.length) * 100);
  const isScientist = viewMode === 'scientist';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Encyclopedia and Field Quests"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#231F1C]/55 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`animate-pop flex max-h-[88vh] w-full max-w-3xl flex-col rounded-xl border bg-[#F3EDE0] shadow-xl ring-1 ring-inset ${
          isScientist
            ? 'border-[#2A6F68]/50 ring-[#2A6F68]/25'
            : 'border-[#CFC4AE] ring-[#CFC4AE]/70'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border-b border-[#CFC4AE] bg-[#FCF9F2] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#466D49]/30 bg-[#E4EDE3] text-[#466D49]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-ui text-xl font-extrabold tracking-tight text-[#231F1C]">
                Field Journal &amp; Quests
              </h2>
              <p className="font-mono-spec text-[11px] font-medium text-[#635B52]">
                {discoveredOrganismIds.length}/{ORGANISMS.length} Species ({totalPct}%) ·{' '}
                {completedQuestIds.length}/{FIELD_QUESTS.length} Quests · {sparks} Sparks
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Encyclopedia"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CFC4AE] bg-[#F3EDE0] text-[#231F1C] transition hover:bg-[#E7DEC9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Sub-Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#CFC4AE] bg-[#E7DEC9] px-5 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('quests')}
              aria-pressed={activeTab === 'quests'}
              className={`rounded-lg border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                activeTab === 'quests'
                  ? 'border-[#231F1C] bg-[#231F1C] text-[#FCF9F2]'
                  : 'border-[#CFC4AE] bg-[#FCF9F2]/85 text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              Field Quests ({completedQuestIds.length}/{FIELD_QUESTS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('species')}
              aria-pressed={activeTab === 'species'}
              className={`rounded-lg border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                activeTab === 'species'
                  ? 'border-[#231F1C] bg-[#231F1C] text-[#FCF9F2]'
                  : 'border-[#CFC4AE] bg-[#FCF9F2]/85 text-[#635B52] hover:text-[#231F1C]'
              }`}
            >
              Encyclopedia ({discoveredOrganismIds.length}/{ORGANISMS.length})
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-3 py-1 text-xs font-semibold text-[#635B52] transition hover:border-[#B85A32]/50 hover:text-[#B85A32] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Journal</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#B85A32]">Reset all?</span>
              <button
                type="button"
                onClick={() => {
                  onResetJournal();
                  setConfirmReset(false);
                  onClose();
                }}
                className="rounded-lg bg-[#B85A32] px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-[#9c4927] cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] px-2.5 py-0.5 text-[11px] font-bold text-[#635B52] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'quests' ? (
            <div className="space-y-4">
              {/* Chapter Progress Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {CHAPTERS.map((ch) => {
                  const total = ORGANISMS.filter((o) => o.chapter === ch.id).length;
                  const found = ORGANISMS.filter(
                    (o) => o.chapter === ch.id && discovered.has(o.id)
                  ).length;
                  const pct = Math.round((found / total) * 100);
                  return (
                    <div
                      key={ch.id}
                      className="rounded-lg border border-[#CFC4AE] bg-[#FCF9F2] p-3 archival-plate-shadow"
                    >
                      <p className="font-mono-spec text-[11px] font-semibold uppercase tracking-wider text-[#231F1C]">
                        CH. {ROMAN_CHAPTER[ch.id] ?? ch.id}
                      </p>
                      <p className="font-mono-spec mt-0.5 text-xs font-semibold text-[#635B52]">
                        {found}/{total} ({pct}%)
                      </p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-[#E7DEC9]">
                        <div
                          className="h-full bg-[#2A6F68]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Structured Quests */}
              <div className="space-y-2.5">
                {FIELD_QUESTS.map((quest) => {
                  const done = completedQuests.has(quest.id);
                  const targetsFound = quest.targetOrganismIds.filter((id) =>
                    discovered.has(id)
                  ).length;
                  return (
                    <div
                      key={quest.id}
                      className={`rounded-xl border p-4 archival-plate-shadow ${
                        done
                          ? 'border-[#466D49]/45 bg-[#E4EDE3]/70'
                          : 'border-[#CFC4AE] bg-[#FCF9F2]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#466D49]" />
                          ) : (
                            <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-[#B8862D]" />
                          )}
                          <div>
                            <h3 className="font-ui text-sm font-extrabold text-[#231F1C]">
                              {quest.title}
                            </h3>
                            <p className="text-xs font-medium text-[#635B52]">
                              {quest.description}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`font-mono-spec inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                            done
                              ? 'border-[#466D49] bg-[#466D49] text-white'
                              : 'border-[#B85A32]/30 bg-[#F6E6DC] text-[#B85A32]'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {done
                            ? 'Completed'
                            : `${targetsFound}/${quest.targetOrganismIds.length} · +${quest.sparkReward} Sparks`}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {quest.targetOrganismIds.map((id) => {
                          const org = ORGANISM_BY_ID.get(id);
                          const has = discovered.has(id);
                          return (
                            <span
                              key={id}
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                has
                                  ? 'border-[#2A6F68]/25 bg-[#E1EFEA] text-[#2A6F68]'
                                  : 'font-mono-spec border-[#CFC4AE] bg-[#E7DEC9] text-[#635B52]'
                              }`}
                            >
                              {has && org ? org.explorer.name : '???'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {discoveredOrganismIds.map((id, idx) => {
                const org = ORGANISM_BY_ID.get(id);
                if (!org) return null;
                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => onSelectOrganism(org)}
                    className="la-item-rest flex items-center gap-3 rounded-xl border border-[#CFC4AE] bg-[#FCF9F2] p-3 text-left cursor-pointer"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#CFC4AE]/70 bg-[#E1EFEA]/70">
                      <OrganismIllustration id={org.id} className="h-10 w-10" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-ui truncate text-sm font-extrabold text-[#231F1C]">
                          {org.explorer.name}
                        </h3>
                        <span className="font-mono-spec shrink-0 text-[10px] font-medium text-[#635B52]">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <p
                        className={
                          isScientist
                            ? 'font-mono-spec truncate text-[11px] font-medium text-[#2A6F68]'
                            : 'truncate text-xs italic text-[#635B52]'
                        }
                      >
                        {isScientist
                          ? `${org.scientist.cladeName} • ${org.scientist.epochAndMa}`
                          : org.explorer.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
