import React, { useMemo, useState } from 'react';
import {
  PART_DEFINITIONS,
  PHASE_METADATA,
  getPhaseParts,
  type ActiveTool,
  type ConstructionGameState,
  type ExteriorStyleId,
  type PhaseId,
  type PlotFocusId,
  type SandboxPresetId,
  type StoryLevel,
} from '../../game/constructionRules';
import type { GameMode } from '../../game/villageGameplay';
import { useGameStore } from '../../state/gameStore';
import { PartSvgIcon } from '../PartIcons';
import { PresetsStyleSection, SiteFloorSection } from './SidebarSections';

const PHASE_SHORT_LABELS: Record<PhaseId, string> = {
  1: 'Base & Decks',
  2: 'Framing',
  3: 'Cladding & Roof',
  4: 'Finish & Yard',
  5: 'Furniture',
  6: 'Electronics',
  7: 'Plants',
  8: 'Animals',
  9: 'Village & Civic',
};

const PHASE_TAG_LABELS: Record<PhaseId, string> = {
  1: 'Base',
  2: 'Framing',
  3: 'Cladding',
  4: 'Yard',
  5: 'Furniture',
  6: 'Tech',
  7: 'Plants',
  8: 'Animals',
  9: 'Village',
};

interface BuildSidebarProps {
  dockCollapsed: boolean;
  gameMode: GameMode;
  rankLevel: number;
  gameState: ConstructionGameState;
  activePlotFocus: PlotFocusId;
  houseCount: number;
  civicCount: number;
  totalParts: number;
  isTouringCompletedHouse: boolean;
  movingPlacementId: string | null;
  undoAvailable: boolean;
  redoAvailable: boolean;
  onToggleDock: () => void;
  onInspectSandbox: () => void;
  onSelectPlotFocus: (plot: PlotFocusId) => void;
  onSelectStory: (story: StoryLevel) => void;
  onApplySandboxPreset: (preset: SandboxPresetId) => void;
  onSelectStyle: (style: ExteriorStyleId) => void;
  onSelectPhase: (phase: PhaseId) => void;
  onSelectTool: (tool: ActiveTool) => void;
  onRotateTool: () => void;
  onUndoSandbox: () => void;
  onRedoSandbox: () => void;
  onCancelMove: () => void;
}

const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.currentTarget.blur();
};

export const BuildSidebar: React.FC<BuildSidebarProps> = ({
  dockCollapsed,
  gameMode,
  rankLevel,
  gameState,
  activePlotFocus,
  houseCount,
  civicCount,
  totalParts,
  isTouringCompletedHouse,
  movingPlacementId,
  undoAvailable,
  redoAvailable,
  onToggleDock,
  onInspectSandbox,
  onSelectPlotFocus,
  onSelectStory,
  onApplySandboxPreset,
  onSelectStyle,
  onSelectPhase,
  onSelectTool,
  onRotateTool,
  onUndoSandbox,
  onRedoSandbox,
  onCancelMove,
}) => {
  const [showAllTools, setShowAllTools] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const stressOverlay = useGameStore((s) => s.stressOverlay);
  const setStressOverlay = useGameStore((s) => s.setStressOverlay);
  const dragBuildEnabled = useGameStore((s) => s.dragBuildEnabled);
  const setDragBuildEnabled = useGameStore((s) => s.setDragBuildEnabled);
  const activeBlueprint = useGameStore((s) => s.activeBlueprint);
  const setBlueprintModalOpen = useGameStore((s) => s.setBlueprintModalOpen);

  const activeParts = getPhaseParts(gameState.currentPhase);
  const allParts = useMemo(() => Object.values(PART_DEFINITIONS), []);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleParts = useMemo(() => {
    if (normalizedQuery) {
      return allParts.filter((part) => {
        const phaseTitle = PHASE_METADATA[part.phase].title.toLowerCase();
        return (
          part.name.toLowerCase().includes(normalizedQuery) ||
          part.shortRole.toLowerCase().includes(normalizedQuery) ||
          phaseTitle.includes(normalizedQuery)
        );
      });
    }
    return showAllTools ? allParts : activeParts;
  }, [normalizedQuery, showAllTools, allParts, activeParts]);

  const placedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of gameState.sandboxPlacements) {
      counts[p.partType] = (counts[p.partType] ?? 0) + 1;
    }
    return counts;
  }, [gameState.sandboxPlacements]);

  const activeToolDef =
    gameState.selectedTool === 'demolish' || gameState.selectedTool === 'move'
      ? null
      : PART_DEFINITIONS[gameState.selectedTool];
  const movingPlacement = movingPlacementId
    ? gameState.sandboxPlacements.find((p) => p.id === movingPlacementId) ?? null
    : null;
  const movingToolDef = movingPlacement ? PART_DEFINITIONS[movingPlacement.partType] : null;

  return (
    <>
      {dockCollapsed && (
        <>
          <div className="fixed bottom-3 left-3 md:top-4 md:bottom-auto md:left-4 z-20 pointer-events-none">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                blurAfterClick(e);
                onToggleDock();
              }}
              className="pointer-events-auto px-3 py-2 rounded-lg bg-[#161c24]/95 border border-white/14 text-xs font-semibold text-[#f8f6f0] hover:border-[#d4a36a] shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Show Tools [H]
            </button>
          </div>
          <div className="sm:hidden fixed bottom-14 left-3 z-10 pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#161c24]/94 border border-white/12 text-[11px] font-mono-num text-[#e2ded5] shadow-lg whitespace-nowrap">
            <span>
              {houseCount}H · {civicCount}C
            </span>
            <span className="text-[#86efac]">${gameState.budget.toLocaleString()}</span>
            {totalParts > 0 && !isTouringCompletedHouse && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  blurAfterClick(e);
                  onInspectSandbox();
                }}
                className="px-1.5 py-0.5 rounded bg-[#d4a36a] text-[#14181f] text-[10px] font-sans font-semibold cursor-pointer"
              >
                Inspect
              </button>
            )}
          </div>
        </>
      )}

      <aside
        aria-label="Architecture build tools"
        className="fixed top-14 md:top-4 bottom-3 md:bottom-4 left-3 md:left-4 z-20 md:z-10 w-[264px] sm:w-[280px] pointer-events-auto flex flex-col bg-[#161c24]/95 border border-white/12 rounded-xl shadow-2xl overflow-hidden transition-transform duration-200 ease-out"
        style={{
          transform: dockCollapsed ? 'translateX(calc(-100% - 24px))' : 'translateX(0)',
        }}
      >
        <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold tracking-wider text-[#d4a36a] uppercase whitespace-nowrap">
              Build Studio
            </span>
            <span className="text-xs font-mono-num text-[#9aa3ad] tabular-nums">
              · {gameState.activeStory}F
            </span>
          </div>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              blurAfterClick(e);
              onToggleDock();
            }}
            className="px-2 py-0.5 rounded text-[11px] font-medium text-[#b8b4aa] hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hide [H]
          </button>
        </div>

        <SiteFloorSection
          activePlotFocus={activePlotFocus}
          activeStory={gameState.activeStory}
          rankLevel={rankLevel}
          gameMode={gameMode}
          onSelectPlotFocus={onSelectPlotFocus}
          onSelectStory={onSelectStory}
        />

        <PresetsStyleSection
          selectedStyle={gameState.selectedStyle}
          onApplySandboxPreset={onApplySandboxPreset}
          onSelectStyle={onSelectStyle}
        />

        <div className="px-3 py-1.5 border-b border-white/10 shrink-0 space-y-1">
          <div>
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase text-[#9aa3ad] mb-0.5">
              <span>Structure</span>
              <span className="font-mono-num text-[#64748b]">1–4</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {([1, 2, 3, 4] as PhaseId[]).map((pid) => {
                const active = !showAllTools && !normalizedQuery && gameState.currentPhase === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={(e) => {
                      blurAfterClick(e);
                      setShowAllTools(false);
                      setSearchQuery('');
                      onSelectPhase(pid);
                    }}
                    className={`px-2 py-1 rounded-md text-left text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                      active
                        ? 'bg-[#d4a36a] text-[#14181f]'
                        : 'bg-[#1c232d] text-[#cbd5e1] hover:bg-[#252e3b] hover:text-white'
                    }`}
                  >
                    {pid}. {PHASE_SHORT_LABELS[pid]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase text-[#9aa3ad] mb-0.5">
              <span>Life &amp; Village</span>
              <span className="font-mono-num text-[#64748b]">5–9</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {([5, 6, 7, 8] as PhaseId[]).map((pid) => {
                const active = !showAllTools && !normalizedQuery && gameState.currentPhase === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={(e) => {
                      blurAfterClick(e);
                      setShowAllTools(false);
                      setSearchQuery('');
                      onSelectPhase(pid);
                    }}
                    className={`px-2 py-1 rounded-md text-left text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                      active
                        ? 'bg-[#d4a36a] text-[#14181f]'
                        : 'bg-[#1c232d] text-[#cbd5e1] hover:bg-[#252e3b] hover:text-white'
                    }`}
                  >
                    {pid}. {PHASE_SHORT_LABELS[pid]}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  setShowAllTools(false);
                  setSearchQuery('');
                  onSelectPhase(9);
                }}
                className={`px-2 py-1 rounded-md text-left text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                  !showAllTools && !normalizedQuery && gameState.currentPhase === 9
                    ? 'bg-[#d4a36a] text-[#14181f]'
                    : 'bg-[#1c232d] text-[#fde68a] hover:bg-[#252e3b] hover:text-white'
                }`}
              >
                9. {PHASE_SHORT_LABELS[9]}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  setSearchQuery('');
                  setShowAllTools((prev) => !prev);
                }}
                className={`px-2 py-1 rounded-md text-center text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer border ${
                  showAllTools && !normalizedQuery
                    ? 'bg-[#263140] border-[#d4a36a] text-white'
                    : 'bg-[#151b23] border-white/10 text-[#9aa3ad] hover:text-white hover:border-white/25'
                }`}
              >
                All Tools ({allParts.length})
              </button>
            </div>
          </div>
        </div>

        <div className="px-3 pt-1.5 pb-1 border-b border-white/8 shrink-0 space-y-1">
          <div className="relative flex items-center">
            <svg
              viewBox="0 0 20 20"
              className="w-3.5 h-3.5 text-[#7f8894] absolute left-2.5 pointer-events-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="5" />
              <path d="M12.5 12.5L16.5 16.5" />
            </svg>
            <input
              type="text"
              aria-label="Search build parts"
              placeholder="Search parts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1 rounded-md bg-[#0f141a] border border-white/10 focus:border-[#d4a36a] focus:outline-none text-xs text-[#f8f6f0] placeholder:text-[#64748b]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-xs text-[#9aa3ad] hover:text-white cursor-pointer"
              >
                ×
              </button>
            )}
          </div>

          <div className="flex items-center justify-between px-0.5">
            <span className="text-[11px] font-semibold text-[#e2ded5]">
              {normalizedQuery
                ? 'Search Results'
                : showAllTools
                  ? 'All Architecture & Decor'
                  : PHASE_METADATA[gameState.currentPhase].title}
            </span>
            <span className="text-[11px] text-[#9aa3ad] tabular-nums">
              {visibleParts.length} {visibleParts.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-1.5 space-y-1">
          {visibleParts.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-xs text-[#9aa3ad]">No parts match &quot;{searchQuery}&quot;</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-3 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] text-[11px] font-medium text-[#e2ded5] cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            visibleParts.map((part) => {
              const selected = gameState.selectedTool === part.type;
              const affordable = gameState.budget >= part.cost;
              const builtCount = placedCounts[part.type] ?? 0;
              return (
                <button
                  key={part.type}
                  type="button"
                  onClick={(e) => {
                    blurAfterClick(e);
                    if (part.phase !== gameState.currentPhase) {
                      onSelectPhase(part.phase);
                    }
                    onSelectTool(part.type);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-lg border text-left transition-colors flex items-center gap-2.5 cursor-pointer ${
                    selected
                      ? 'bg-[#263140] border-[#d4a36a] text-white'
                      : 'bg-[#1b222c] border-white/8 text-[#d6d3cb] hover:border-white/25 hover:bg-[#202834]'
                  } ${!affordable ? 'opacity-55' : ''}`}
                >
                  <div
                    className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: part.accentColor,
                    }}
                  >
                    <PartSvgIcon type={part.type} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold leading-tight truncate">
                        {part.name}
                      </span>
                      <span className="text-[11px] font-mono-num font-semibold text-[#a3e635] tabular-nums shrink-0">
                        ${part.cost.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 mt-0.5">
                      <span className="text-[11px] text-[#9aa3ad] truncate">{part.shortRole}</span>
                      <span className="text-[10px] font-mono-num text-[#7f8894] shrink-0 tabular-nums">
                        {builtCount > 0 && (
                          <span className="text-[#d4a36a] mr-1">×{builtCount}</span>
                        )}
                        {!showAllTools && !normalizedQuery && part.hotkey
                          ? `[${part.hotkey}]`
                          : PHASE_TAG_LABELS[part.phase]}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-3 py-1.5 border-t border-white/10 bg-[#12171f] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-medium text-[#cbd5e1] truncate">
            {activeToolDef ? (
              <>
                <span className="text-[#d4a36a] font-semibold">Active:</span> {activeToolDef.name}
              </>
            ) : gameState.selectedTool === 'move' ? (
              movingToolDef ? (
                <span className="text-[#7dd3fc] font-semibold">Moving: {movingToolDef.name}</span>
              ) : (
                <span className="text-[#7dd3fc] font-semibold">Move Mode · Pick Object</span>
              )
            ) : (
              <span className="text-[#fca5a5] font-semibold">Demolish &amp; Refund Mode</span>
            )}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {movingToolDef ? (
              <button
                type="button"
                tabIndex={-1}
                title="Cancel Move [Esc]"
                onClick={(e) => {
                  blurAfterClick(e);
                  onCancelMove();
                }}
                className="px-1.5 py-0.5 rounded bg-[#1e3346] border border-[#38bdf8]/60 hover:bg-[#27445d] text-[10px] font-semibold text-[#bae6fd] whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                tabIndex={-1}
                title="Redo Undone Action [Ctrl+Y]"
                disabled={!redoAvailable}
                onClick={(e) => {
                  blurAfterClick(e);
                  onRedoSandbox();
                }}
                className="px-1.5 py-0.5 rounded bg-[#1b222c] border border-white/10 hover:border-[#d4a36a] disabled:opacity-35 disabled:cursor-not-allowed text-[10px] font-semibold text-[#cbd5e1] whitespace-nowrap cursor-pointer"
              >
                Redo
              </button>
            )}
            <span className="text-[10px] font-mono-num text-[#9aa3ad]">
              {gameState.activeStory}F · {gameState.rotationSteps * 90}°
            </span>
          </div>
        </div>

        <div className="px-2.5 pt-1.5 border-t border-white/8 bg-[#11161d] grid grid-cols-3 gap-1 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            title="Drag-Fill Rectangle [Shift+Drag]"
            onClick={(e) => {
              blurAfterClick(e);
              setDragBuildEnabled((prev) => !prev);
            }}
            className={`px-1 py-1 rounded-md border text-[10px] font-semibold whitespace-nowrap text-center cursor-pointer transition-colors ${
              dragBuildEnabled
                ? 'bg-[#263140] border-[#d4a36a] text-[#fde68a]'
                : 'bg-[#171e27] border-white/10 text-[#cbd5e1] hover:border-[#d4a36a]/60'
            }`}
          >
            {dragBuildEnabled ? 'Drag Fill: ON' : 'Drag Fill'}
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Blueprints & Schematics"
            onClick={(e) => {
              blurAfterClick(e);
              setBlueprintModalOpen(true);
            }}
            className={`px-1 py-1 rounded-md border text-[10px] font-semibold whitespace-nowrap text-center cursor-pointer transition-colors ${
              activeBlueprint
                ? 'bg-[#193042] border-[#38bdf8] text-[#bae6fd]'
                : 'bg-[#171e27] border-white/10 text-[#cbd5e1] hover:border-[#d4a36a]/60'
            }`}
          >
            {activeBlueprint ? 'Stamp Ready' : 'Blueprints'}
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Toggle Structural Stress Overlay [B]"
            onClick={(e) => {
              blurAfterClick(e);
              setStressOverlay((prev) => !prev);
            }}
            className={`px-1 py-1 rounded-md border text-[10px] font-semibold whitespace-nowrap text-center cursor-pointer transition-colors ${
              stressOverlay
                ? 'bg-[#2a2216] border-[#f59e0b] text-[#fde68a]'
                : 'bg-[#171e27] border-white/10 text-[#cbd5e1] hover:border-[#d4a36a]/60'
            }`}
          >
            {stressOverlay ? 'Stress: ON [B]' : 'Stress [B]'}
          </button>
        </div>

        <div className="px-2.5 py-1.5 bg-[#11161d] grid grid-cols-4 gap-1 shrink-0">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Rotate tool"
            title="Rotate [R]"
            onClick={(e) => {
              blurAfterClick(e);
              onRotateTool();
            }}
            className="px-1 py-2 rounded-lg border border-white/10 bg-[#1b222c] hover:border-[#d4a36a] text-[#e2ded5] text-[10.5px] font-semibold whitespace-nowrap text-center cursor-pointer"
          >
            Rot {gameState.rotationSteps * 90}°
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Undo last action"
            title="Undo Last Action [Z]"
            disabled={!undoAvailable}
            onClick={(e) => {
              blurAfterClick(e);
              onUndoSandbox();
            }}
            className="px-1 py-2 rounded-lg border border-white/10 bg-[#1b222c] hover:border-[#d4a36a] disabled:opacity-40 disabled:cursor-not-allowed text-[#e2ded5] text-[10.5px] font-semibold whitespace-nowrap text-center cursor-pointer"
          >
            Undo [Z]
          </button>
          <button
            type="button"
            aria-label="Move built object"
            title="Move Built Object [G]"
            onClick={(e) => {
              blurAfterClick(e);
              onSelectTool('move');
            }}
            className={`px-0.5 py-2 rounded-lg border transition-colors whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer ${
              gameState.selectedTool === 'move'
                ? 'bg-[#193042] border-[#38bdf8] text-[#bae6fd]'
                : 'bg-[#1b222c] border-white/10 text-[#e2ded5] hover:border-[#38bdf8]/60'
            }`}
          >
            <PartSvgIcon type="move" className="w-3 h-3 text-[#38bdf8] shrink-0" />
            <span className="text-[10px] font-semibold tracking-tight">Move [G]</span>
          </button>
          <button
            type="button"
            aria-label="Demolish tool"
            title="Demolish & Refund [X]"
            onClick={(e) => {
              blurAfterClick(e);
              onSelectTool('demolish');
            }}
            className={`px-0.5 py-2 rounded-lg border transition-colors whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer ${
              gameState.selectedTool === 'demolish'
                ? 'bg-[#3f2023] border-[#f87171] text-[#fecaca]'
                : 'bg-[#1b222c] border-white/10 text-[#e2ded5] hover:border-[#f87171]/60'
            }`}
          >
            <PartSvgIcon type="demolish" className="w-3 h-3 text-[#f87171] shrink-0" />
            <span className="text-[10px] font-semibold tracking-tight">Del [X]</span>
          </button>
        </div>
      </aside>
    </>
  );
};
