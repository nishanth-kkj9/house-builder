import React from 'react';
import {
  EXTERIOR_STYLE_OPTIONS,
  MAX_STORY,
  MIN_STORY,
  PART_DEFINITIONS,
  PHASE_METADATA,
  PLOT_CONFIGS,
  computeSandboxMetrics,
  getPhaseParts,
  type ActiveTool,
  type ConstructionGameState,
  type ExteriorStyleId,
  type GameScreenState,
  type InspectionReport,
  type LightingPreset,
  type PhaseId,
  type PlotFocusId,
  type SandboxPresetId,
  type StoryLevel,
} from '../game/constructionRules';
import {
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  type ActiveMayorBuff,
  type GameMode,
  type MayorContractStatus,
  type MayorDispatchEvent,
  type SimSpeed,
  type VillageSimulationStats,
} from '../game/villageGameplay';
import type { HoverInfo } from './HouseViewport';
import { PartSvgIcon, TitleEmblemSvg } from './PartIcons';

interface GameHudProps {
  screenState: GameScreenState;
  gameMode: GameMode;
  simSpeed: SimSpeed;
  gameState: ConstructionGameState;
  villageStats: VillageSimulationStats;
  contracts: MayorContractStatus[];
  activeContract: MayorContractStatus | null;
  completedContractCount: number;
  incomeProgress: number;
  lastIncomePopup: { amount: number; key: number } | null;
  activeBuff: ActiveMayorBuff | null;
  pendingDispatch: MayorDispatchEvent | null;
  expressTruckReady: boolean;
  charterVictoryOpen: boolean;
  lightingPreset: LightingPreset;
  autoCycleSky: boolean;
  villageDay: number;
  walkMode: boolean;
  cutawayAbove: boolean;
  muted: boolean;
  dockCollapsed: boolean;
  hasSavedBuild: boolean;
  activePlotFocus: PlotFocusId;
  hoverInfo: HoverInfo | null;
  statusBanner: { text: string; tone: 'info' | 'warn' | 'success' } | null;
  inspectionReport: InspectionReport | null;
  isTouringCompletedHouse: boolean;
  onStartCareer: () => void;
  onStartSandbox: () => void;
  onSwitchToSandbox: () => void;
  onContinueSavedGame: () => void;
  onResumeGame: () => void;
  onPauseGame: () => void;
  onRestartGame: () => void;
  onReturnToTitle: () => void;
  onSelectPhase: (phase: PhaseId) => void;
  onSelectTool: (tool: ActiveTool) => void;
  onSelectStyle: (style: ExteriorStyleId) => void;
  onRotateTool: () => void;
  onSelectStory: (story: StoryLevel) => void;
  onSelectPlotFocus: (plot: PlotFocusId) => void;
  onSelectSimSpeed: (speed: SimSpeed) => void;
  onResolveDispatch: (choice: 'A' | 'B' | 'dismiss') => void;
  onContinueEndless: () => void;
  onDismissCharterVictory: () => void;
  onUndoSandbox: () => void;
  onRedoSandbox: () => void;
  undoAvailable: boolean;
  redoAvailable: boolean;
  movingPlacementId: string | null;
  onCancelMove: () => void;
  onApplySandboxPreset: (preset: SandboxPresetId) => void;
  onInspectSandbox: () => void;
  onToggleLighting: () => void;
  onToggleCutaway: () => void;
  onToggleWalkMode: () => void;
  onFocusLot: () => void;
  onToggleMute: () => void;
  onToggleDock: () => void;
  onTourHouse: () => void;
  onOpenInspection: () => void;
  cloudSignedIn: boolean;
  cloudProjectsCount: number;
  onOpenCloudSaves: () => void;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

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

export const GameHud: React.FC<GameHudProps> = ({
  screenState,
  gameMode,
  simSpeed,
  gameState,
  villageStats,
  contracts,
  activeContract,
  completedContractCount,
  incomeProgress,
  lastIncomePopup,
  activeBuff,
  pendingDispatch,
  expressTruckReady,
  charterVictoryOpen,
  lightingPreset,
  autoCycleSky,
  villageDay,
  walkMode,
  cutawayAbove,
  muted,
  dockCollapsed,
  hasSavedBuild,
  activePlotFocus,
  hoverInfo,
  statusBanner,
  inspectionReport,
  isTouringCompletedHouse,
  onStartCareer,
  onStartSandbox,
  onSwitchToSandbox,
  onContinueSavedGame,
  onResumeGame,
  onPauseGame,
  onRestartGame,
  onReturnToTitle,
  onSelectPhase,
  onSelectTool,
  onSelectStyle,
  onRotateTool,
  onSelectStory,
  onSelectPlotFocus,
  onSelectSimSpeed,
  onResolveDispatch,
  onContinueEndless,
  onDismissCharterVictory,
  onUndoSandbox,
  onRedoSandbox,
  undoAvailable,
  redoAvailable,
  movingPlacementId,
  onCancelMove,
  onApplySandboxPreset,
  onInspectSandbox,
  onToggleLighting,
  onToggleCutaway,
  onToggleWalkMode,
  onFocusLot,
  onToggleMute,
  onToggleDock,
  onTourHouse,
  onOpenInspection,
  cloudSignedIn,
  cloudProjectsCount,
  onOpenCloudSaves,
}) => {
  const [siteSectionOpen, setSiteSectionOpen] = React.useState(true);
  const [templateSectionOpen, setTemplateSectionOpen] = React.useState(true);
  const [showAllTools, setShowAllTools] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [contractCardCollapsed, setContractCardCollapsed] = React.useState(false);
  const [contractsModalOpen, setContractsModalOpen] = React.useState(false);

  const sandboxMetrics = computeSandboxMetrics(gameState.sandboxPlacements);
  const activeParts = getPhaseParts(gameState.currentPhase);
  const allParts = React.useMemo(() => Object.values(PART_DEFINITIONS), []);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleParts = React.useMemo(() => {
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

  const placedCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of gameState.sandboxPlacements) {
      counts[p.partType] = (counts[p.partType] ?? 0) + 1;
    }
    return counts;
  }, [gameState.sandboxPlacements]);

  const houseLabel = sandboxMetrics.houseCount === 1 ? 'House' : 'Houses';
  const activeStyleOption =
    EXTERIOR_STYLE_OPTIONS.find((opt) => opt.id === gameState.selectedStyle) ?? EXTERIOR_STYLE_OPTIONS[0];
  const plotSummary =
    activePlotFocus === 'all' ? 'All Village' : PLOT_CONFIGS[activePlotFocus].shortLabel;
  const activeToolDef =
    gameState.selectedTool === 'demolish' || gameState.selectedTool === 'move'
      ? null
      : PART_DEFINITIONS[gameState.selectedTool];
  const movingPlacement = movingPlacementId
    ? gameState.sandboxPlacements.find((p) => p.id === movingPlacementId) ?? null
    : null;
  const movingToolDef = movingPlacement ? PART_DEFINITIONS[movingPlacement.partType] : null;

  const blurAfterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
  };

  // --- TITLE SCREEN ---
  if (screenState === 'title') {
    return (
      <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-6 sm:p-10">
        <div className="max-w-xl pt-2 sm:pt-6 pointer-events-auto">
          <TitleEmblemSvg />

          <p className="mt-3 text-sm sm:text-base font-medium text-[#f4f1ea] bg-[#161c24]/92 px-3.5 py-2.5 rounded-lg border border-white/12 inline-block shadow-lg">
            Grow a living 3D village across six districts. Complete Mayor Contracts, earn real-time rent &amp; market income, and build multi-story homes, town squares, shops, and gardens.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                blurAfterClick(e);
                onStartCareer();
              }}
              className="px-6 py-3.5 rounded-lg bg-[#d97724] hover:bg-[#e38433] active:scale-[0.98] text-white font-display font-semibold text-base tracking-tight shadow-lg border border-[#f6b172]/40 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Play Career ($65K)
            </button>
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onStartSandbox();
              }}
              className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#f8f6f0] font-display font-semibold text-base tracking-tight shadow-lg border border-white/15 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Free Sandbox ($5M)
            </button>
            {hasSavedBuild && (
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onContinueSavedGame();
                }}
                className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#86efac] font-display font-semibold text-base tracking-tight shadow-lg border border-[#34d399]/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue Saved
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                blurAfterClick(e);
                onOpenCloudSaves();
              }}
              className="px-5 py-3.5 rounded-lg bg-[#161c24]/92 hover:bg-[#1f2833] text-[#d4a36a] font-display font-semibold text-base tracking-tight shadow-lg border border-white/15 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {cloudSignedIn ? `Cloud Saves (${cloudProjectsCount})` : 'Cloud Saves'}
            </button>
          </div>
        </div>

        <div className="w-full flex justify-center pb-1">
          <p className="text-xs sm:text-sm font-medium text-[#f8f6f0] hud-stroke-text tracking-wide text-center">
            Drag Orbit · Scroll Zoom · WASD Pan · R Rotate · G Move · C Cutaway · V Walk · L Sky · [ / ] Floors 1F–8F
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* COLLAPSED SIDEBAR RE-OPEN BUTTON & MOBILE BOTTOM-LEFT STATUS PILL */}
      {screenState === 'playing' && dockCollapsed && (
        <>
          <div className="fixed top-4 left-4 z-20 pointer-events-none">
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
          <div className="sm:hidden fixed bottom-4 left-4 z-10 pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#161c24]/94 border border-white/12 text-[11px] font-mono-num text-[#e2ded5] shadow-lg whitespace-nowrap">
            <span>
              {sandboxMetrics.houseCount}H · {sandboxMetrics.civicCount}C
            </span>
            <span className="text-[#86efac]">${gameState.budget.toLocaleString()}</span>
            {sandboxMetrics.totalParts > 0 && !isTouringCompletedHouse && (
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

      {/* STRUCTURED LEFT BUILD SIDEBAR */}
      {screenState === 'playing' && (
        <aside
          aria-label="Architecture build tools"
          className="fixed top-4 bottom-4 left-4 z-20 md:z-10 w-[264px] sm:w-[280px] pointer-events-auto flex flex-col bg-[#161c24]/95 border border-white/12 rounded-xl shadow-2xl overflow-hidden transition-transform duration-200 ease-out"
          style={{
            transform: dockCollapsed ? 'translateX(calc(-100% - 24px))' : 'translateX(0)',
          }}
        >
          {/* 1. Sidebar Header */}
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

          {/* 2. Section: Site & Floor */}
          <div className="border-b border-white/10 shrink-0">
            <button
              type="button"
              tabIndex={-1}
              aria-expanded={siteSectionOpen}
              onClick={(e) => {
                blurAfterClick(e);
                setSiteSectionOpen((prev) => !prev);
              }}
              className="w-full px-3.5 py-1.5 bg-[#12171f]/80 hover:bg-[#19202b] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#cbd5e1]">
                Site &amp; Floor
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-mono-num text-[#9aa3ad] tabular-nums">
                <span>
                  {plotSummary} · {gameState.activeStory}F
                </span>
                <svg
                  viewBox="0 0 20 20"
                  className={`w-3.5 h-3.5 transition-transform ${siteSectionOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 7.5l5 5 5-5" />
                </svg>
              </span>
            </button>

            {siteSectionOpen && (
              <div className="px-3 pt-1 pb-1.5 space-y-1">
                {/* Village District Switcher */}
                <div className="flex items-start gap-1.5">
                  <span className="w-8 shrink-0 pt-1 text-[10.5px] font-medium text-[#9aa3ad]">Zone</span>
                  <div
                    aria-label="Village districts"
                    className="flex-1 space-y-0.5 bg-[#0f141a] p-0.5 rounded-lg border border-white/8"
                  >
                    <div className="grid grid-cols-4 gap-0.5">
                      {(
                        [
                          { id: 'west', label: 'West' },
                          { id: 'center', label: 'Center' },
                          { id: 'east', label: 'East' },
                          { id: 'all', label: 'All' },
                        ] as const
                      ).map((plot) => {
                        const active = activePlotFocus === plot.id;
                        const unlocked =
                          plot.id === 'all' ||
                          isPlotUnlockedForMode(plot.id, villageStats.rank.level, gameMode);
                        const reqTitle = plot.id === 'all' ? '' : getPlotRequiredRankTitle(plot.id);
                        return (
                          <button
                            key={plot.id}
                            type="button"
                            tabIndex={-1}
                            title={unlocked ? undefined : `Locked — Reach ${reqTitle} rank to build here`}
                            onClick={(e) => {
                              blurAfterClick(e);
                              onSelectPlotFocus(plot.id);
                            }}
                            className={`py-1 px-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-0.5 cursor-pointer ${
                              active
                                ? 'bg-[#d4a36a] text-[#14181f]'
                                : unlocked
                                  ? 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                                  : 'text-[#64748b] hover:bg-white/5 hover:text-[#9aa3ad]'
                            }`}
                          >
                            {!unlocked && (
                              <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 shrink-0" fill="currentColor" aria-hidden="true">
                                <path d="M11 7V5a3 3 0 00-6 0v2H4v7h8V7h-1zm-4.5-2a1.5 1.5 0 013 0v2h-3V5z" />
                              </svg>
                            )}
                            <span>{plot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-3 gap-0.5">
                      {(
                        [
                          { id: 'north_west', label: 'Manor NW' },
                          { id: 'town_square', label: 'Town Sq' },
                          { id: 'market_row', label: 'Market' },
                        ] as const
                      ).map((plot) => {
                        const active = activePlotFocus === plot.id;
                        const unlocked = isPlotUnlockedForMode(plot.id, villageStats.rank.level, gameMode);
                        const reqTitle = getPlotRequiredRankTitle(plot.id);
                        return (
                          <button
                            key={plot.id}
                            type="button"
                            tabIndex={-1}
                            title={unlocked ? undefined : `Locked — Reach ${reqTitle} rank to build here`}
                            onClick={(e) => {
                              blurAfterClick(e);
                              onSelectPlotFocus(plot.id);
                            }}
                            className={`py-1 px-0.5 rounded text-[10.5px] font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-0.5 cursor-pointer ${
                              active
                                ? 'bg-[#d4a36a] text-[#14181f]'
                                : unlocked
                                  ? 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                                  : 'text-[#64748b] hover:bg-white/5 hover:text-[#9aa3ad]'
                            }`}
                          >
                            {!unlocked && (
                              <svg viewBox="0 0 16 16" className="w-2.5 h-2.5 shrink-0" fill="currentColor" aria-hidden="true">
                                <path d="M11 7V5a3 3 0 00-6 0v2H4v7h8V7h-1zm-4.5-2a1.5 1.5 0 013 0v2h-3V5z" />
                              </svg>
                            )}
                            <span>{plot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Active Floor Selector */}
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-8 shrink-0 text-[10.5px] font-medium text-[#9aa3ad]"
                    title={`Floor ${gameState.activeStory}F of ${MAX_STORY}F`}
                  >
                    Floor
                  </span>
                  <div className="flex-1 grid grid-cols-6 gap-0.5 bg-[#0f141a] p-0.5 rounded-lg border border-white/8">
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label="Floor down"
                      title="Floor Down [[]"
                      disabled={gameState.activeStory <= MIN_STORY}
                      onClick={(e) => {
                        blurAfterClick(e);
                        onSelectStory(gameState.activeStory - 1);
                      }}
                      className="py-1 rounded text-xs font-bold text-[#9aa3ad] hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
                    >
                      −
                    </button>
                    {[1, 2, 3, gameState.activeStory > 4 ? gameState.activeStory : 4].map((st) => (
                      <button
                        key={st}
                        type="button"
                        tabIndex={-1}
                        title={`Build on ${st}F level ([ / ])`}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onSelectStory(st);
                        }}
                        className={`py-1 rounded text-[11px] font-semibold font-mono-num tabular-nums transition-colors cursor-pointer ${
                          gameState.activeStory === st
                            ? 'bg-[#d4a36a] text-[#14181f]'
                            : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        {st}F
                      </button>
                    ))}
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label="Add floor"
                      title="Floor Up []]"
                      disabled={gameState.activeStory >= MAX_STORY}
                      onClick={(e) => {
                        blurAfterClick(e);
                        onSelectStory(gameState.activeStory + 1);
                      }}
                      className="py-1 rounded text-xs font-bold text-[#9aa3ad] hover:text-white hover:bg-white/8 disabled:opacity-35 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3. Section: Starters & Exterior Style */}
          <div className="border-b border-white/10 shrink-0">
            <button
              type="button"
              tabIndex={-1}
              aria-expanded={templateSectionOpen}
              onClick={(e) => {
                blurAfterClick(e);
                setTemplateSectionOpen((prev) => !prev);
              }}
              className="w-full px-3.5 py-1.5 bg-[#12171f]/80 hover:bg-[#19202b] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
            >
              <span className="text-[11px] font-semibold tracking-wider uppercase text-[#cbd5e1]">
                Starters &amp; Finish
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-[#9aa3ad]">
                <span
                  className="w-2 h-2 rounded-sm border border-black/30"
                  style={{ backgroundColor: activeStyleOption.sidingSwatch }}
                  aria-hidden="true"
                />
                <span>{activeStyleOption.label}</span>
                <svg
                  viewBox="0 0 20 20"
                  className={`w-3.5 h-3.5 transition-transform ${templateSectionOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 7.5l5 5 5-5" />
                </svg>
              </span>
            </button>

            {templateSectionOpen && (
              <div className="px-3 pt-1 pb-1.5 space-y-1">
                {/* Starter Village & House Templates */}
                <div className="flex items-start gap-1.5">
                  <span className="w-8 shrink-0 pt-1 text-[10.5px] font-medium text-[#9aa3ad]">Preset</span>
                  <div className="flex-1 space-y-1">
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('hamlet');
                        }}
                        className="px-1 py-1 rounded bg-[#2a241b] hover:bg-[#3a3022] border border-[#d4a36a]/45 text-[#fde68a] text-[10.5px] font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Village
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('market_plaza');
                        }}
                        className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        Plaza
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('empty');
                        }}
                        className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#3f2023] border border-white/8 text-[#fca5a5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('cottage');
                        }}
                        className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        Cottage
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('l_villa');
                        }}
                        className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        2F Villa
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          blurAfterClick(e);
                          onApplySandboxPreset('townhouse');
                        }}
                        className="px-1 py-1 rounded bg-[#1f2732] hover:bg-[#2a3544] border border-white/8 text-[#e2ded5] text-[10.5px] font-medium whitespace-nowrap cursor-pointer"
                      >
                        3F Town
                      </button>
                    </div>
                  </div>
                </div>

                {/* Exterior Finish Palette */}
                <div className="flex items-center gap-1.5">
                  <span className="w-8 shrink-0 text-[10.5px] font-medium text-[#9aa3ad]">Style</span>
                  <div className="flex-1 grid grid-cols-4 gap-1">
                    {EXTERIOR_STYLE_OPTIONS.map((opt) => {
                      const active = gameState.selectedStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => {
                            blurAfterClick(e);
                            onSelectStyle(opt.id);
                          }}
                          className={`px-0.5 py-1 rounded border text-[10.5px] font-medium flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#263140] border-[#d4a36a] text-white'
                              : 'bg-[#1b222c] border-white/8 text-[#cbd5e1] hover:border-white/25'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-sm border border-black/30 shrink-0"
                            style={{ backgroundColor: opt.sidingSwatch }}
                            aria-hidden="true"
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Build Categories: Structure vs Interior & Garden */}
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

          {/* 5. Quick Filter + Scrollable Category Items Catalog */}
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
                <p className="text-xs text-[#9aa3ad]">No parts match "{searchQuery}"</p>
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
                          {!showAllTools && !normalizedQuery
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

          {/* 6. Active Tool Strip & Footer Actions */}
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

          <div className="px-2.5 py-1.5 border-t border-white/8 bg-[#11161d] grid grid-cols-4 gap-1 shrink-0">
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
              className={`px-1 py-2 rounded-lg border transition-colors whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer ${
                gameState.selectedTool === 'move'
                  ? 'bg-[#193042] border-[#38bdf8] text-[#bae6fd]'
                  : 'bg-[#1b222c] border-white/10 text-[#e2ded5] hover:border-[#38bdf8]/60'
              }`}
            >
              <PartSvgIcon type="move" className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
              <span className="text-[10.5px] font-semibold">Move [G]</span>
            </button>
            <button
              type="button"
              aria-label="Demolish tool"
              title="Demolish & Refund [X]"
              onClick={(e) => {
                blurAfterClick(e);
                onSelectTool('demolish');
              }}
              className={`px-1 py-2 rounded-lg border transition-colors whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer ${
                gameState.selectedTool === 'demolish'
                  ? 'bg-[#3f2023] border-[#f87171] text-[#fecaca]'
                  : 'bg-[#1b222c] border-white/10 text-[#e2ded5] hover:border-[#f87171]/60'
              }`}
            >
              <PartSvgIcon type="demolish" className="w-3.5 h-3.5 text-[#f87171] shrink-0" />
              <span className="text-[10.5px] font-semibold">Del [X]</span>
            </button>
          </div>
        </aside>
      )}

      {/* TOP STATUS BAR & UTILITY CONTROLS (Clear of Sidebar) */}
      <div
        className={`fixed top-4 right-4 z-10 pointer-events-none flex items-start justify-between gap-2 sm:gap-3 ${
          dockCollapsed || screenState !== 'playing'
            ? 'left-[136px] sm:left-40'
            : 'left-4 md:left-[312px]'
        }`}
      >
        {/* Project Readout */}
        <div className="hidden sm:flex pointer-events-auto bg-[#161c24]/92 border border-white/12 rounded-xl px-3.5 py-2 shadow-lg items-center gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-[#d4a36a] uppercase whitespace-nowrap">
              <span>
                {villageStats.rank.title} · {gameMode === 'career' ? 'Career' : 'Sandbox'} · Day{' '}
                {villageDay} · {gameState.activeStory}F
              </span>
              {activeBuff && (
                <span className="px-1.5 py-0.2 rounded bg-[#2a2216] border border-[#f59e0b]/45 text-[#fde68a] font-mono-num normal-case tabular-nums">
                  {activeBuff.label} · {Math.ceil(activeBuff.remainingSeconds)}s
                </span>
              )}
              {gameMode === 'career' && expressTruckReady && (
                <span className="px-1.5 py-0.2 rounded bg-[#18291e] border border-[#34d399]/45 text-[#86efac] normal-case">
                  Express Crate on High St
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2.5 mt-0.5">
              <span className="font-display font-bold text-base lg:text-lg leading-none text-[#f8f6f0] tabular-nums whitespace-nowrap">
                {sandboxMetrics.houseCount} {houseLabel} · {sandboxMetrics.civicCount} Civic ·{' '}
                {villageStats.population} Pop · {villageStats.happiness}% Happy
              </span>
              <span className="hidden xl:inline text-xs text-[#b8b4aa] tabular-nums whitespace-nowrap">
                {sandboxMetrics.totalParts} Parts · Max {sandboxMetrics.stories}F
              </span>
            </div>
          </div>

          <div className="h-7 w-px bg-white/12" aria-hidden="true" />

          <div className="shrink-0">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-[#9aa3ad] uppercase whitespace-nowrap">
              <span>Budget</span>
              {gameMode === 'career' && villageStats.incomePerCycle > 0 && (
                <span
                  className="text-[#a3e635] font-mono-num normal-case tabular-nums whitespace-nowrap"
                  title={`Gross +$${villageStats.grossIncomePerCycle.toLocaleString()} − Civic Upkeep -$${villageStats.upkeepPerCycle.toLocaleString()}${
                    villageStats.synergyIncomeBonus > 0
                      ? ` (includes +$${villageStats.synergyIncomeBonus} synergy)`
                      : ''
                  }`}
                >
                  +${villageStats.incomePerCycle.toLocaleString()} net
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5 whitespace-nowrap">
              <span className="font-mono-num font-semibold text-base leading-tight text-[#86efac] tabular-nums whitespace-nowrap">
                ${gameState.budget.toLocaleString()}
              </span>
              {gameMode === 'career' && villageStats.upkeepPerCycle > 0 && (
                <span className="text-[10px] font-mono-num text-[#9aa3ad] tabular-nums whitespace-nowrap">
                  (−${villageStats.upkeepPerCycle}/8s)
                </span>
              )}
              {lastIncomePopup && gameMode === 'career' && (
                <span
                  key={lastIncomePopup.key}
                  className="text-[10.5px] font-mono-num font-semibold text-[#fde68a] whitespace-nowrap"
                >
                  +${lastIncomePopup.amount.toLocaleString()}
                </span>
              )}
            </div>
            {gameMode === 'career' && villageStats.incomePerCycle > 0 && (
              <div className="mt-1 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#34d399] transition-[width] duration-200"
                  style={{ width: `${Math.round(incomeProgress * 100)}%` }}
                />
              </div>
            )}
          </div>

          {sandboxMetrics.totalParts > 0 && !isTouringCompletedHouse && (
            <>
              <div className="h-7 w-px bg-white/12" aria-hidden="true" />
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  blurAfterClick(e);
                  onInspectSandbox();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#d4a36a] text-[#14181f] text-xs font-semibold hover:bg-[#e2b680] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inspect Build
              </button>
            </>
          )}

          {isTouringCompletedHouse && inspectionReport && (
            <>
              <div className="h-7 w-px bg-white/12" aria-hidden="true" />
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onOpenInspection();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#d4a36a] text-[#14181f] text-xs font-semibold hover:bg-[#e2b680] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inspection Report
              </button>
            </>
          )}
        </div>

        {/* Top-Right Compact Utility Buttons + Simulation Speed */}
        <div
          className={`pointer-events-auto flex-wrap justify-end items-center gap-1.5 ml-auto min-w-0 max-w-full sm:shrink-0 ${
            !dockCollapsed && screenState === 'playing' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div
            role="group"
            aria-label="Simulation speed"
            className="h-9 px-1 rounded-lg bg-[#161c24]/92 border border-white/12 flex items-center gap-0.5"
          >
            {([1, 2, 3] as SimSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                tabIndex={-1}
                aria-label={`Set simulation speed ${spd}x`}
                aria-pressed={simSpeed === spd}
                onClick={(e) => {
                  blurAfterClick(e);
                  onSelectSimSpeed(spd);
                }}
                className={`px-1.5 py-1 rounded text-[11px] font-mono-num font-bold tabular-nums transition-colors cursor-pointer ${
                  simSpeed === spd
                    ? 'bg-[#d4a36a] text-[#14181f]'
                    : 'text-[#cbd5e1] hover:bg-white/8 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
          <button
            type="button"
            tabIndex={-1}
            aria-label={cutawayAbove ? 'Show all floors' : 'Hide floors above active level'}
            title="Floor Cutaway [C]"
            onClick={(e) => {
              blurAfterClick(e);
              onToggleCutaway();
            }}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              cutawayAbove
                ? 'bg-[#d4a36a] border-[#f6b172] text-[#14181f]'
                : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 3L3 8l9 5 9-5-9-5z" strokeDasharray={cutawayAbove ? '2.5 2.5' : undefined} />
              <path d="M3 13l9 5 9-5M3 17.5l9 4.5 9-4.5" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={walkMode ? 'Switch to Orbit camera' : 'Switch to Walkthrough view'}
            title="Walkthrough Camera [V]"
            onClick={(e) => {
              blurAfterClick(e);
              onToggleWalkMode();
            }}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              walkMode
                ? 'bg-[#d4a36a] border-[#f6b172] text-[#14181f]'
                : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="5" r="2" />
              <path d="M10 21l2-6 3 2v4M8 14l4-4 4 3M12 10V7" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={`Switch lighting (${
              autoCycleSky
                ? 'Auto Day/Night'
                : lightingPreset === 'morning'
                  ? 'Daylight'
                  : lightingPreset === 'golden'
                    ? 'Golden Hour'
                    : 'Evening'
            })`}
            title={autoCycleSky ? 'Sky: Auto Day/Night Cycle [L]' : 'Cycle Sky Lighting [L]'}
            onClick={(e) => {
              blurAfterClick(e);
              onToggleLighting();
            }}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              autoCycleSky
                ? 'bg-[#1b312d] border-[#34d399] text-[#86efac]'
                : lightingPreset === 'evening'
                  ? 'bg-[#273449] border-[#7dd3fc] text-[#bae6fd]'
                  : lightingPreset === 'golden'
                    ? 'bg-[#36281c] border-[#d4a36a] text-[#fde68a]'
                    : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
            }`}
          >
            {lightingPreset === 'evening' ? (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Center camera on lot"
            title="Focus Lot [F]"
            onClick={(e) => {
              blurAfterClick(e);
              onFocusLot();
            }}
            className="w-9 h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 9V5a2 2 0 012-2h4M15 3h4a2 2 0 012 2v4M21 15v4a2 2 0 01-2 2h-4M9 21H5a2 2 0 01-2-2v-4" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title="Mute Audio [M]"
            onClick={(e) => {
              blurAfterClick(e);
              onToggleMute();
            }}
            className="w-9 h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#f87171]" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Cloud saves"
            title="Cloud Saves"
            onClick={(e) => {
              blurAfterClick(e);
              onOpenCloudSaves();
            }}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              cloudSignedIn
                ? 'bg-[#161c24]/92 border-[#34d399]/45 text-[#86efac] hover:border-[#d4a36a]'
                : 'bg-[#161c24]/92 border-white/12 text-[#f4f1ea] hover:border-[#d4a36a]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M17.5 19H7a4.5 4.5 0 01-.5-8.97A5.5 5.5 0 0117.3 8.6a4 4 0 01.2 10.4z" />
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause game"
            title="Pause [P / Esc]"
            onClick={(e) => {
              blurAfterClick(e);
              onPauseGame();
            }}
            className="w-9 h-9 rounded-lg bg-[#161c24]/92 border border-white/12 text-[#f4f1ea] hover:border-[#d4a36a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5v14M15 5v14" />
            </svg>
          </button>
        </div>
      </div>

      {/* BOTTOM-RIGHT COMPACT MAYOR CONTRACTS TRACKER */}
      {screenState === 'playing' && !isTouringCompletedHouse && (
        <div className="fixed bottom-4 right-4 z-10 pointer-events-none flex flex-col items-end">
          {contractCardCollapsed ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                blurAfterClick(e);
                setContractCardCollapsed(false);
              }}
              className="pointer-events-auto px-3 py-1.5 rounded-lg bg-[#161c24]/94 border border-[#d4a36a]/45 text-xs font-semibold text-[#f8f6f0] hover:border-[#d4a36a] shadow-lg whitespace-nowrap cursor-pointer"
            >
              Contracts ({completedContractCount}/{contracts.length})
            </button>
          ) : (
            <>
              {dockCollapsed && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    setContractsModalOpen(true);
                  }}
                  className="sm:hidden pointer-events-auto px-3 py-1.5 rounded-lg bg-[#161c24]/94 border border-[#d4a36a]/45 text-xs font-semibold text-[#f8f6f0] hover:border-[#d4a36a] shadow-lg whitespace-nowrap cursor-pointer"
                >
                  Contracts ({completedContractCount}/{contracts.length})
                </button>
              )}
              <div className="hidden sm:block pointer-events-auto w-[276px] bg-[#161c24]/94 border border-white/12 rounded-xl p-3 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    blurAfterClick(e);
                    setContractsModalOpen(true);
                  }}
                  className="text-[11px] font-semibold tracking-wider uppercase text-[#d4a36a] hover:text-[#f6b172] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {activeContract
                    ? `Contract ${activeContract.order}/${contracts.length}`
                    : `All ${contracts.length} Contracts Done`}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      blurAfterClick(e);
                      setContractsModalOpen(true);
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#1f2732] hover:bg-[#2a3544] text-[10px] font-medium text-[#cbd5e1] whitespace-nowrap cursor-pointer"
                  >
                    Ledger ({completedContractCount}/{contracts.length})
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Minimize contracts panel"
                    onClick={(e) => {
                      blurAfterClick(e);
                      setContractCardCollapsed(true);
                    }}
                    className="px-1.5 py-0.5 rounded text-[11px] text-[#9aa3ad] hover:text-white hover:bg-white/8 cursor-pointer"
                  >
                    −
                  </button>
                </div>
              </div>

              {activeContract ? (
                <div className="mt-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {activeContract.title}
                    </span>
                    <span className="text-[11px] font-mono-num font-semibold text-[#86efac] shrink-0 tabular-nums">
                      +${activeContract.reward.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {activeContract.requirements.map((req) => (
                      <div
                        key={req.label}
                        className="flex items-center justify-between text-[11px] text-[#b8b4aa]"
                      >
                        <span className={req.met ? 'text-[#86efac] line-through' : ''}>
                          {req.label}
                        </span>
                        <span
                          className={`font-mono-num tabular-nums ${
                            req.met ? 'text-[#86efac]' : 'text-[#e2ded5]'
                          }`}
                        >
                          {req.current}/{req.target}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#d4a36a] transition-[width] duration-200"
                      style={{ width: `${Math.round(activeContract.progressRatio * 100)}%` }}
                    />
                  </div>
                  {villageStats.topDemand && (
                    <div className="mt-1.5 text-[10.5px] text-[#cbd5e1] truncate">
                      <span className="text-[#fde68a] font-semibold">Tip:</span>{' '}
                      {villageStats.topDemand}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-1.5 text-xs text-[#bbf7d0]">
                  Grand Village Charter complete. Keep expanding your town or tour at street level!
                </div>
              )}
            </div>
            </>
          )}
        </div>
      )}

      {/* NON-BLOCKING MAYOR DISPATCH DILEMMA CARD */}
      {screenState === 'playing' && pendingDispatch && (
        <div
          className={`fixed bottom-14 z-20 pointer-events-none flex justify-center ${
            dockCollapsed ? 'inset-x-4' : 'left-4 md:left-[312px] right-4 sm:right-[300px]'
          }`}
        >
          <div className="pointer-events-auto w-full max-w-md bg-[#161c24]/96 border border-[#d4a36a]/55 rounded-xl p-3 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-semibold tracking-wider uppercase text-[#d4a36a]">
                  Mayor Dispatch Choice
                </div>
                <div className="text-xs font-bold text-white mt-0.5">{pendingDispatch.title}</div>
              </div>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Dismiss Mayor dispatch"
                onClick={(e) => {
                  blurAfterClick(e);
                  onResolveDispatch('dismiss');
                }}
                className="px-1.5 py-0.5 rounded text-xs text-[#9aa3ad] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                ×
              </button>
            </div>
            <p className="text-[11px] text-[#cbd5e1] mt-1">{pendingDispatch.description}</p>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {(
                [
                  { key: 'A' as const, opt: pendingDispatch.optionA },
                  { key: 'B' as const, opt: pendingDispatch.optionB },
                ] as const
              ).map(({ key, opt }) => {
                const cantAfford =
                  opt.cashDelta < 0 &&
                  gameMode === 'career' &&
                  gameState.budget + opt.cashDelta < 0;
                return (
                  <button
                    key={key}
                    type="button"
                    tabIndex={-1}
                    disabled={cantAfford}
                    onClick={(e) => {
                      blurAfterClick(e);
                      onResolveDispatch(key);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      opt.buff
                        ? 'bg-[#252016] hover:bg-[#332b1c] border-[#d4a36a]/50 text-[#fde68a]'
                        : 'bg-[#172820] hover:bg-[#1e352a] border-[#34d399]/45 text-[#bbf7d0]'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">{opt.label}</div>
                    <div className="text-[10px] text-[#cbd5e1] mt-0.5">{opt.effectText}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM-CENTER TRANSIENT STATUS / HOVER FEEDBACK */}
      {screenState === 'playing' && (statusBanner || hoverInfo) && (
        <div
          className={`fixed z-10 pointer-events-none flex justify-center ${
            dockCollapsed ? 'bottom-16 sm:bottom-4 inset-x-4' : 'bottom-4 left-4 md:left-[312px] right-4 sm:right-[300px]'
          }`}
        >
          <div
            className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium shadow-lg whitespace-nowrap max-w-[520px] truncate ${
              statusBanner
                ? statusBanner.tone === 'warn'
                  ? 'bg-[#3b1f22]/95 border-[#f87171]/40 text-[#fecaca]'
                  : statusBanner.tone === 'success'
                    ? 'bg-[#173326]/95 border-[#34d399]/40 text-[#bbf7d0]'
                    : 'bg-[#161c24]/94 border-white/12 text-[#f4f1ea]'
                : hoverInfo?.valid
                  ? 'bg-[#161c24]/94 border-[#34d399]/40 text-[#a7f3d0]'
                  : 'bg-[#2e1e20]/94 border-[#f87171]/40 text-[#fecaca]'
            }`}
          >
            {statusBanner
              ? statusBanner.text
              : hoverInfo?.valid
                ? hoverInfo.label
                : hoverInfo?.reason || hoverInfo?.label}
          </div>
        </div>
      )}

      {/* MAYOR CONTRACTS & VILLAGE RANK LEDGER MODAL */}
      {screenState === 'playing' && contractsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contracts-ledger-title"
          className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/70 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl max-h-[85vh] flex flex-col bg-[#161c24] border border-white/14 rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold tracking-wider uppercase text-[#d4a36a]">
                  Mayor Ledger · {villageStats.rank.title}
                </div>
                <h2 id="contracts-ledger-title" className="font-display text-xl font-bold text-white">
                  Village Contracts ({completedContractCount}/{contracts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setContractsModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="px-5 py-3 bg-[#12171f] border-b border-white/10 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[#cbd5e1] tabular-nums">
                  Day <strong className="text-white">{villageDay}</strong> · Score:{' '}
                  <strong className="text-white">{villageStats.rank.score}</strong>
                  {villageStats.rank.nextTitle
                    ? ` · Next: ${villageStats.rank.nextTitle} (${villageStats.rank.nextThreshold})`
                    : ' · Max Rank'}
                </span>
                <span className="text-[#86efac] font-mono-num tabular-nums">
                  {villageStats.population} Pop · {villageStats.happiness}% Happy · +$
                  {villageStats.incomePerCycle.toLocaleString()}/8s
                  {villageStats.synergyIncomeBonus > 0
                    ? ` (+$${villageStats.synergyIncomeBonus} Synergy)`
                    : ''}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { label: 'Shelter', value: villageStats.needs.shelter },
                    { label: 'Trade & Food', value: villageStats.needs.commerce },
                    { label: 'Parks & Green', value: villageStats.needs.nature },
                    { label: 'Civic & Light', value: villageStats.needs.civic },
                  ] as const
                ).map((need) => (
                  <div key={need.label} className="bg-[#181f29] border border-white/8 rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10.5px] text-[#cbd5e1]">
                      <span>{need.label}</span>
                      <span className="font-mono-num font-semibold text-white tabular-nums">
                        {need.value}%
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-[width] duration-200 ${
                          need.value >= 75
                            ? 'bg-[#34d399]'
                            : need.value >= 45
                              ? 'bg-[#d4a36a]'
                              : 'bg-[#f87171]'
                        }`}
                        style={{ width: `${need.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {contracts.map((c) => (
                <div
                  key={c.id}
                  className={`p-3.5 rounded-xl border ${
                    c.completed
                      ? 'bg-[#13261d] border-[#34d399]/35'
                      : 'bg-[#1b222c] border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {c.order}. {c.title}
                      </div>
                      <p className="text-[11px] text-[#9aa3ad] mt-0.5">{c.summary}</p>
                    </div>
                    <span
                      className={`text-xs font-mono-num font-semibold shrink-0 tabular-nums ${
                        c.completed ? 'text-[#86efac]' : 'text-[#fde68a]'
                      }`}
                    >
                      {c.completed ? 'Completed' : `+$${c.reward.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                    {c.requirements.map((r) => (
                      <span
                        key={r.label}
                        className={`font-mono-num tabular-nums ${
                          r.met ? 'text-[#86efac]' : 'text-[#cbd5e1]'
                        }`}
                      >
                        {r.label}: {r.current}/{r.target}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PAUSED MODAL */}
      {screenState === 'paused' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="fixed inset-0 z-20 pointer-events-auto bg-[#0d1117]/65 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-[#161c24] border border-white/14 rounded-2xl p-6 shadow-2xl text-center">
            <div className="text-xs font-semibold tracking-wider uppercase text-[#d4a36a]">
              Site Paused
            </div>
            <h2 id="pause-title" className="font-display text-2xl font-bold text-white mt-1">
              Construction Hold
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3 text-left bg-[#1d242e] p-3.5 rounded-xl border border-white/8">
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Village Rank</div>
                <div className="font-mono-num text-sm font-semibold text-white tabular-nums">
                  {villageStats.rank.title} · {completedContractCount}/{contracts.length} Quests
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Budget Left</div>
                <div className="font-mono-num text-sm font-semibold text-[#86efac] tabular-nums">
                  ${gameState.budget.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Population</div>
                <div className="font-mono-num text-sm font-semibold text-white tabular-nums">
                  {villageStats.population} Folk · {villageStats.happiness}% Happy
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Village Income</div>
                <div className="font-mono-num text-sm font-semibold text-[#fde68a] tabular-nums">
                  {gameMode === 'career'
                    ? `+$${villageStats.incomePerCycle.toLocaleString()} / 8s`
                    : 'Free Sandbox'}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onResumeGame();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#d4a36a] hover:bg-[#e2b680] text-[#14181f] font-semibold text-sm transition-colors cursor-pointer"
              >
                Resume Build
              </button>
              {gameMode === 'career' && (
                <button
                  type="button"
                  onClick={(e) => {
                    blurAfterClick(e);
                    onSwitchToSandbox();
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#1d2b38] hover:bg-[#273a4c] text-[#bae6fd] font-semibold text-sm border border-[#38bdf8]/35 transition-colors cursor-pointer"
                >
                  Switch to Free Sandbox ($5M)
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onOpenCloudSaves();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1e2631] hover:bg-[#283342] text-[#f8f6f0] font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
              >
                Cloud Saves
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onRestartGame();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/10 transition-colors cursor-pointer"
              >
                Clear &amp; Restart Lot
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onReturnToTitle();
                }}
                className="w-full py-2.5 px-4 rounded-lg text-[#b8b4aa] hover:text-white font-medium text-sm transition-colors cursor-pointer"
              >
                Title Screen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / CERTIFICATE OF OCCUPANCY MODAL */}
      {screenState === 'gameover' && inspectionReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
          className="fixed inset-0 z-20 pointer-events-auto bg-[#0d1117]/68 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#161c24] border border-[#d4a36a]/45 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold tracking-wider uppercase text-[#86efac]">
                  Custom Architecture Inspection
                </div>
                <h2 id="victory-title" className="font-display text-2xl font-bold text-white mt-1">
                  Certificate of Occupancy
                </h2>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#d4a36a] text-[#14181f] font-display font-bold text-xl flex items-center justify-center shrink-0">
                {inspectionReport.grade}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 bg-[#1d242e] px-4 py-3.5 rounded-xl border border-white/8">
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Houses · Civic</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.houseCount} · {inspectionReport.civicCount}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Floor Area</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.footprintSqFt.toLocaleString()} sq ft
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Parts · Height</div>
                <div className="font-mono-num text-base font-semibold text-white mt-0.5 tabular-nums whitespace-nowrap">
                  {inspectionReport.partsBuilt} · {inspectionReport.stories}F
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#9aa3ad] uppercase">Time</div>
                <div className="font-mono-num text-base font-semibold text-[#86efac] mt-0.5 tabular-nums whitespace-nowrap">
                  {formatDuration(inspectionReport.elapsedSeconds)}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs text-[#cbd5e1]">
              <div className="flex justify-between">
                <span>Structural Foundation &amp; Framing</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.structuralScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Weatherproofing &amp; Roof Envelope</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.weatherproofScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>
                  Village Life, Yards &amp; Pets ({inspectionReport.decorCount})
                </span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.livabilityScore}%</span>
              </div>
              <div className="flex justify-between">
                <span>Craftsmanship &amp; Build Efficiency</span>
                <span className="font-mono-num text-white tabular-nums">{inspectionReport.craftsmanshipScore}%</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onTourHouse();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/12 transition-colors cursor-pointer whitespace-nowrap"
              >
                Walk Village
              </button>
              <button
                type="button"
                data-start="true"
                onClick={(e) => {
                  blurAfterClick(e);
                  onStartCareer();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#d97724] hover:bg-[#e38433] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                New Village
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GRAND VILLAGE CHARTER VICTORY CELEBRATION MODAL */}
      {screenState === 'playing' && charterVictoryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="charter-victory-title"
          className="fixed inset-0 z-30 pointer-events-auto bg-[#0d1117]/72 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#161c24] border border-[#d4a36a]/60 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold tracking-wider uppercase text-[#86efac]">
                  All 8 Mayor Contracts Complete
                </div>
                <h2 id="charter-victory-title" className="font-display text-2xl font-bold text-white mt-1">
                  Grand Village Charter Awarded
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Charter Celebration"
                onClick={(e) => {
                  blurAfterClick(e);
                  onDismissCharterVictory();
                }}
                className="px-2.5 py-1 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-xs font-semibold text-[#cbd5e1] cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="mt-2 text-xs text-[#cbd5e1]">
              Your settlement has grown into a thriving multi-district town across Timber &amp; Mortar.
            </p>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-[#1d242e] p-3.5 rounded-xl border border-white/8">
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Rank</div>
                <div className="font-mono-num text-sm font-semibold text-[#fde68a] mt-0.5">
                  {villageStats.rank.title}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Population</div>
                <div className="font-mono-num text-sm font-semibold text-white mt-0.5 tabular-nums">
                  {villageStats.population} Folk
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Happiness</div>
                <div className="font-mono-num text-sm font-semibold text-[#86efac] mt-0.5 tabular-nums">
                  {villageStats.happiness}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#9aa3ad] uppercase">Net Income</div>
                <div className="font-mono-num text-sm font-semibold text-[#a3e635] mt-0.5 tabular-nums">
                  +${villageStats.incomePerCycle.toLocaleString()}/8s
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onContinueEndless();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#d97724] hover:bg-[#e38433] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Continue Endless Mode
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onDismissCharterVictory();
                  onTourHouse();
                }}
                className="py-2.5 px-4 rounded-lg bg-[#222a35] hover:bg-[#2c3644] text-white font-semibold text-sm border border-white/12 transition-colors cursor-pointer whitespace-nowrap"
              >
                Walk Village
              </button>
              <button
                type="button"
                onClick={(e) => {
                  blurAfterClick(e);
                  onStartCareer();
                }}
                className="py-2.5 px-4 rounded-lg bg-[#181f29] hover:bg-[#232c3a] text-[#cbd5e1] font-semibold text-sm border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                New Career
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
