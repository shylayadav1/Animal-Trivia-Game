import { useEffect, useMemo, useState } from 'react';
import { DiscoveryLibrary } from './components/DiscoveryLibrary';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { EvolutionCompleteModal } from './components/EvolutionCompleteModal';
import { SpecimenDetailModal } from './components/SpecimenCard';
import { TreeOfLifeModal } from './components/TreeOfLifeModal';
import { WorkspaceCanvas } from './components/WorkspaceCanvas';
import { Organism } from './data/evolutionData';
import { useEvolutionGame } from './hooks/useEvolutionGame';

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

export function App() {
  const {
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
    showCompletionModal,
    shimmerOrganismIds,
    shimmerCatalystIds,
    spawnWorkspaceItem,
    duplicateWorkspaceItem,
    moveWorkspaceItem,
    removeWorkspaceItem,
    cleanUpBoard,
    restoreStarters,
    combineAny,
    selectForDock,
    clearSlot1,
    clearSlot2,
    togglePinSlot1,
    useHintSpark,
    toggleViewMode,
    toggleMute,
    resetJournal,
    dismissToast,
    dismissMismatch,
    dismissHint,
    openCompletionModal,
    closeCompletionModal,
  } = useEvolutionGame();

  const [showTreeModal, setShowTreeModal] = useState(false);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [inspectedOrganism, setInspectedOrganism] = useState<Organism | null>(null);

  const activeQuestTargetIds = useMemo(() => {
    const ids = new Set<string>();
    for (const quest of activeQuests) {
      for (const id of quest.targetOrganismIds) {
        ids.add(id);
      }
    }
    return ids;
  }, [activeQuests]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (inspectedOrganism) {
          e.preventDefault();
          setInspectedOrganism(null);
          return;
        }
        if (showCompletionModal) {
          e.preventDefault();
          closeCompletionModal();
          return;
        }
        if (showTreeModal) {
          e.preventDefault();
          setShowTreeModal(false);
          return;
        }
        if (showEncyclopedia) {
          e.preventDefault();
          setShowEncyclopedia(false);
          return;
        }
        if (discoveryToast) {
          e.preventDefault();
          dismissToast();
          return;
        }
        if (activeHint) {
          e.preventDefault();
          dismissHint();
          return;
        }
        if (slot1) {
          e.preventDefault();
          clearSlot1();
        }
        return;
      }

      if (
        (e.key === 'h' || e.key === 'H') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        if (
          isEditableElement(e.target) ||
          isEditableElement(document.activeElement)
        ) {
          return;
        }
        if (
          inspectedOrganism ||
          showCompletionModal ||
          showTreeModal ||
          showEncyclopedia ||
          discoveryToast?.isNew
        ) {
          return;
        }
        e.preventDefault();
        useHintSpark();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    inspectedOrganism,
    showCompletionModal,
    showTreeModal,
    showEncyclopedia,
    discoveryToast,
    activeHint,
    slot1,
    closeCompletionModal,
    dismissToast,
    dismissHint,
    clearSlot1,
    useHintSpark,
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F3EDE0] text-[#231F1C] lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Left ~72%: Freeform Open Archival Vellum Workspace */}
      <div className="flex min-h-[560px] flex-1 flex-col lg:w-[72%]">
        <WorkspaceCanvas
          state={state}
          currentChapter={currentChapter}
          activeQuests={activeQuests}
          slot1={slot1}
          slot2={slot2}
          pinSlot1={pinSlot1}
          discoveryToast={discoveryToast}
          mismatchMessage={mismatchMessage}
          wiggleInstanceIds={wiggleInstanceIds}
          wiggleDock={wiggleDock}
          activeHint={activeHint}
          confetti={confetti}
          mergeBurst={mergeBurst}
          shimmerOrganismIds={shimmerOrganismIds}
          shimmerCatalystIds={shimmerCatalystIds}
          onMoveItem={moveWorkspaceItem}
          onSpawnItem={spawnWorkspaceItem}
          onDuplicateItem={duplicateWorkspaceItem}
          onRemoveItem={removeWorkspaceItem}
          onCombineAny={combineAny}
          onSelectDockOrItem={selectForDock}
          onClearSlot1={clearSlot1}
          onClearSlot2={clearSlot2}
          onTogglePinSlot1={togglePinSlot1}
          onCleanUpBoard={cleanUpBoard}
          onRestoreStarters={restoreStarters}
          onUseHintSpark={useHintSpark}
          onOpenTreeOfLife={() => setShowTreeModal(true)}
          onOpenEncyclopedia={() => setShowEncyclopedia(true)}
          onOpenCompletionModal={openCompletionModal}
          onInspectOrganism={(org) => setInspectedOrganism(org)}
          onToggleViewMode={toggleViewMode}
          onToggleMute={toggleMute}
          onDismissToast={dismissToast}
          onDismissMismatch={dismissMismatch}
          onDismissHint={dismissHint}
        />
      </div>

      {/* Right ~28%: Scrollable Linen Discovery Library */}
      <div className="h-[420px] shrink-0 lg:h-full lg:w-[28%] lg:min-w-[290px] lg:max-w-[380px]">
        <DiscoveryLibrary
          discoveredOrganismIds={state.discoveredOrganismIds}
          unlockedCatalystIds={state.unlockedCatalystIds}
          slot1={slot1}
          viewMode={state.viewMode}
          activeHint={activeHint}
          activeQuestTargetIds={activeQuestTargetIds}
          shimmerOrganismIds={shimmerOrganismIds}
          shimmerCatalystIds={shimmerCatalystIds}
          onSelectItem={selectForDock}
          onSpawnToBoard={(id, kind) => spawnWorkspaceItem(id, kind)}
        />
      </div>

      {showTreeModal && (
        <TreeOfLifeModal
          discoveredOrganismIds={state.discoveredOrganismIds}
          viewMode={state.viewMode}
          onSelectOrganism={(org) => setInspectedOrganism(org)}
          onClose={() => setShowTreeModal(false)}
        />
      )}

      {showEncyclopedia && (
        <EncyclopediaModal
          discoveredOrganismIds={state.discoveredOrganismIds}
          completedQuestIds={state.completedQuestIds}
          sparks={state.sparks}
          viewMode={state.viewMode}
          onSelectOrganism={(org) => setInspectedOrganism(org)}
          onResetJournal={resetJournal}
          onClose={() => setShowEncyclopedia(false)}
        />
      )}

      {showCompletionModal && (
        <EvolutionCompleteModal
          completedQuestIds={state.completedQuestIds}
          sparks={state.sparks}
          onViewTreeOfLife={() => {
            closeCompletionModal();
            setShowTreeModal(true);
          }}
          onOpenEncyclopedia={() => {
            closeCompletionModal();
            setShowEncyclopedia(true);
          }}
          onResetJournal={() => {
            resetJournal();
          }}
          onClose={closeCompletionModal}
        />
      )}

      {inspectedOrganism && (
        <SpecimenDetailModal
          organism={inspectedOrganism}
          viewMode={state.viewMode}
          discoveredOrganismIds={state.discoveredOrganismIds}
          onToggleViewMode={toggleViewMode}
          onClose={() => setInspectedOrganism(null)}
        />
      )}
    </div>
  );
}

export default App;
