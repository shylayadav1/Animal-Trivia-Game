import {
  Anchor,
  BookOpen,
  Compass,
  FlaskConical,
  Grid2X2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameModeTab, ViewMode } from '../types/critter';

export interface TopBarProps {
  activeTab: GameModeTab;
  onSelectTab: (tab: GameModeTab) => void;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  muted: boolean;
  onToggleMute: () => void;
  unlockedCount: number;
  totalCount: number;
}

export function TopBar({
  activeTab,
  onSelectTab,
  viewMode,
  onToggleViewMode,
  muted,
  onToggleMute,
  unlockedCount,
  totalCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DFDFDF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        {/* NYT-Style Editorial Masthead */}
        <button
          type="button"
          onClick={() => onSelectTab('animal-dive')}
          className="flex items-baseline gap-2 text-left focus:outline-none cursor-pointer"
        >
          <span className="font-editorial text-2xl font-bold tracking-tight text-[#121212] sm:text-[26px]">
            Wildling
          </span>
          <span className="hidden text-xs font-medium text-[#666666] sm:inline">
            Daily Animal Games
          </span>
        </button>

        {/* Clean 3-Tab Switcher */}
        <nav aria-label="Game navigation" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectTab('animal-dive')}
            aria-current={activeTab === 'animal-dive' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
              activeTab === 'animal-dive'
                ? 'border-[#121212] bg-[#121212] text-white'
                : 'border-[#D4D4D4] bg-white text-[#121212] hover:border-[#121212]'
            }`}
          >
            <Anchor className="h-3.5 w-3.5 shrink-0" />
            <span>Animal Dive</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('creature-groups')}
            aria-current={activeTab === 'creature-groups' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
              activeTab === 'creature-groups'
                ? 'border-[#121212] bg-[#121212] text-white'
                : 'border-[#D4D4D4] bg-white text-[#121212] hover:border-[#121212]'
            }`}
          >
            <Grid2X2 className="h-3.5 w-3.5 shrink-0" />
            <span>Creature Groups</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('stickerbook')}
            aria-current={activeTab === 'stickerbook' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm cursor-pointer ${
              activeTab === 'stickerbook'
                ? 'border-[#121212] bg-[#121212] text-white'
                : 'border-[#D4D4D4] bg-white text-[#121212] hover:border-[#121212]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>
              Stickerbook ({unlockedCount}/{totalCount})
            </span>
          </button>
        </nav>

        {/* Minimalist Preferences */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Reading and science detail mode"
            className="inline-flex rounded-full border border-[#D4D4D4] bg-[#F7F7F5] p-0.5"
          >
            <button
              type="button"
              onClick={() => onToggleViewMode('explorer')}
              aria-pressed={viewMode === 'explorer'}
              title="Explorer View (Kid-Friendly)"
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'explorer'
                  ? 'bg-white text-[#121212] shadow-xs'
                  : 'text-[#666666] hover:text-[#121212]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Explorer</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleViewMode('scientist')}
              aria-pressed={viewMode === 'scientist'}
              title="Scientist View (Biology & Game Theory)"
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                viewMode === 'scientist'
                  ? 'bg-[#121212] text-white shadow-xs'
                  : 'text-[#666666] hover:text-[#121212]'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Scientist</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={muted}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4D4D4] bg-white text-[#121212] transition hover:border-[#121212] cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#767676]" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
