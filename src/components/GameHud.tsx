import React from 'react';
import {
  computeSandboxMetrics,
  type ActiveTool,
  type ConstructionGameState,
  type ExteriorStyleId,
  type PhaseId,
  type PlotFocusId,
  type SandboxPresetId,
  type StoryLevel,
} from '../game/constructionRules';
import type {
  MayorContractStatus,
  SimSpeed,
  VillageSimulationStats,
} from '../game/villageGameplay';
import { recordAnalyticsEvent } from '../game/analytics';
import { useGameStore } from '../state/gameStore';
import type { TouchPreviewState } from './HouseViewport';
import { ACHIEVEMENTS } from '../game/achievements';
import { AchievementsModal } from './hud/AchievementsModal';
import { BlueprintModal } from './hud/BlueprintModal';
import { BuildSidebar } from './hud/BuildSidebar';
import { ContractCard } from './hud/ContractCard';
import { DispatchModal } from './hud/DispatchModal';
import { GalleryModal } from './hud/GalleryModal';
import { OnboardingOverlay } from './hud/OnboardingOverlay';
import { PauseMenu } from './hud/PauseMenu';
import { PhotoModeOverlay } from './hud/PhotoModeOverlay';
import { SettingsModal } from './hud/SettingsModal';
import { StatsBar } from './hud/StatsBar';
import { TitleScreen } from './hud/TitleScreen';
import { TouchWalkJoystick } from './hud/TouchWalkJoystick';
import { VictoryModal } from './hud/VictoryModal';

export interface GameHudProps {
  seasonLabel: string;
  villageStats: VillageSimulationStats;
  contracts: MayorContractStatus[];
  activeContract: MayorContractStatus | null;
  completedContractCount: number;
  cloudSignedIn: boolean;
  cloudProjectsCount: number;
  touchPreview: TouchPreviewState | null;
  virtualMoveStickRef: React.MutableRefObject<{ x: number; y: number }>;
  onConfirmTouchPreview: () => void;
  onCancelTouchPreview: () => void;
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
  onOpenCloudSaves: () => void;
  onRepairCharred: () => void;
  onLoadGalleryBuild: (state: ConstructionGameState, label: string) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  seasonLabel,
  villageStats,
  contracts,
  activeContract,
  completedContractCount,
  cloudSignedIn,
  cloudProjectsCount,
  touchPreview,
  virtualMoveStickRef,
  onConfirmTouchPreview,
  onCancelTouchPreview,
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
  onOpenCloudSaves,
  onRepairCharred,
  onLoadGalleryBuild,
}) => {
  const screenState = useGameStore((s) => s.screenState);
  const gameMode = useGameStore((s) => s.gameMode);
  const simSpeed = useGameStore((s) => s.simSpeed);
  const gameState = useGameStore((s) => s.gameState);
  const dailyRequests = useGameStore((s) => s.dailyRequests);
  const incomeProgress = useGameStore((s) => s.incomeProgress);
  const lastIncomePopup = useGameStore((s) => s.lastIncomePopup);
  const activeBuff = useGameStore((s) => s.activeBuff);
  const pendingDispatch = useGameStore((s) => s.pendingDispatch);
  const expressTruckReady = useGameStore((s) => s.expressTruckReady);
  const stormRemainingSec = useGameStore((s) => s.stormRemainingSec);
  const fireHazard = useGameStore((s) => s.fireHazard);
  const charredPlacementIds = useGameStore((s) => s.charredPlacementIds);
  const charterVictoryOpen = useGameStore((s) => s.charterVictoryOpen);
  const lightingPreset = useGameStore((s) => s.lightingPreset);
  const autoCycleSky = useGameStore((s) => s.autoCycleSky);
  const villageDay = useGameStore((s) => s.villageDay);
  const walkMode = useGameStore((s) => s.walkMode);
  const cutawayAbove = useGameStore((s) => s.cutawayAbove);
  const muted = useGameStore((s) => s.muted);
  const dockCollapsed = useGameStore((s) => s.dockCollapsed);
  const hasSavedBuild = useGameStore((s) => s.hasSavedBuild);
  const activePlotFocus = useGameStore((s) => s.activePlotFocus);
  const hoverInfo = useGameStore((s) => s.hoverInfo);
  const statusBanner = useGameStore((s) => s.statusBanner);
  const inspectionReport = useGameStore((s) => s.inspectionReport);
  const isTouringCompletedHouse = useGameStore((s) => s.isTouringCompletedHouse);
  const movingPlacementId = useGameStore((s) => s.movingPlacementId);
  const blueprintModalOpen = useGameStore((s) => s.blueprintModalOpen);
  const activeBlueprint = useGameStore((s) => s.activeBlueprint);
  const photoMode = useGameStore((s) => s.photoMode);
  const photoDofEnabled = useGameStore((s) => s.photoDofEnabled);
  const settingsModalOpen = useGameStore((s) => s.settingsModalOpen);
  const achievementsModalOpen = useGameStore((s) => s.achievementsModalOpen);
  const galleryModalOpen = useGameStore((s) => s.galleryModalOpen);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const settings = useGameStore((s) => s.settings);
  const setBlueprintModalOpen = useGameStore((s) => s.setBlueprintModalOpen);
  const setActiveBlueprint = useGameStore((s) => s.setActiveBlueprint);
  const setPhotoMode = useGameStore((s) => s.setPhotoMode);
  const setPhotoDofEnabled = useGameStore((s) => s.setPhotoDofEnabled);
  const setSettingsModalOpen = useGameStore((s) => s.setSettingsModalOpen);
  const setAchievementsModalOpen = useGameStore((s) => s.setAchievementsModalOpen);
  const setGalleryModalOpen = useGameStore((s) => s.setGalleryModalOpen);
  const triggerPhotoCapture = useGameStore((s) => s.triggerPhotoCapture);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const sandboxMetrics = React.useMemo(
    () => computeSandboxMetrics(gameState.sandboxPlacements),
    [gameState.sandboxPlacements],
  );

  if (screenState === 'title') {
    return (
      <>
        <TitleScreen
          hasSavedBuild={hasSavedBuild}
          cloudSignedIn={cloudSignedIn}
          cloudProjectsCount={cloudProjectsCount}
          onStartCareer={onStartCareer}
          onStartSandbox={onStartSandbox}
          onContinueSavedGame={onContinueSavedGame}
          onOpenCloudSaves={onOpenCloudSaves}
          onOpenGallery={() => setGalleryModalOpen(true)}
        />
        <GalleryModal
          open={galleryModalOpen}
          currentPlacements={gameState.sandboxPlacements}
          simSeed={gameState.simSeed}
          onLoadBuild={onLoadGalleryBuild}
          onShareExported={() => recordAnalyticsEvent('share_code_exported')}
          onShareImported={() => recordAnalyticsEvent('share_code_imported')}
          onClose={() => setGalleryModalOpen(false)}
        />
      </>
    );
  }

  if (photoMode && screenState === 'playing') {
    return (
      <PhotoModeOverlay
        open={true}
        fov={settings.fov}
        dofEnabled={photoDofEnabled}
        seasonLabel={seasonLabel}
        onChangeFov={(fov) => updateSettings({ fov })}
        onToggleDof={() => setPhotoDofEnabled((v) => !v)}
        onCycleLighting={onToggleLighting}
        onCaptureSnapshot={triggerPhotoCapture}
        onClose={() => setPhotoMode(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {screenState === 'playing' && (
        <BuildSidebar
          dockCollapsed={dockCollapsed}
          gameMode={gameMode}
          rankLevel={villageStats.rank.level}
          gameState={gameState}
          activePlotFocus={activePlotFocus}
          houseCount={sandboxMetrics.houseCount}
          civicCount={sandboxMetrics.civicCount}
          totalParts={sandboxMetrics.totalParts}
          isTouringCompletedHouse={isTouringCompletedHouse}
          movingPlacementId={movingPlacementId}
          undoAvailable={undoAvailable}
          redoAvailable={redoAvailable}
          onToggleDock={onToggleDock}
          onInspectSandbox={onInspectSandbox}
          onSelectPlotFocus={onSelectPlotFocus}
          onSelectStory={onSelectStory}
          onApplySandboxPreset={onApplySandboxPreset}
          onSelectStyle={onSelectStyle}
          onSelectPhase={onSelectPhase}
          onSelectTool={onSelectTool}
          onRotateTool={onRotateTool}
          onUndoSandbox={onUndoSandbox}
          onRedoSandbox={onRedoSandbox}
          onCancelMove={onCancelMove}
        />
      )}

      <StatsBar
        screenState={screenState}
        gameMode={gameMode}
        simSpeed={simSpeed}
        dockCollapsed={dockCollapsed}
        villageDay={villageDay}
        seasonLabel={seasonLabel}
        reducedMotion={settings.reducedMotion}
        activeStory={gameState.activeStory}
        budget={gameState.budget}
        houseCount={sandboxMetrics.houseCount}
        civicCount={sandboxMetrics.civicCount}
        totalParts={sandboxMetrics.totalParts}
        maxStories={sandboxMetrics.stories}
        villageStats={villageStats}
        incomeProgress={incomeProgress}
        lastIncomePopup={lastIncomePopup}
        activeBuff={activeBuff}
        expressTruckReady={expressTruckReady}
        stormRemainingSec={stormRemainingSec}
        fireHazardClicksLeft={fireHazard ? fireHazard.clicksRemaining : null}
        charredCount={charredPlacementIds.length}
        lightingPreset={lightingPreset}
        autoCycleSky={autoCycleSky}
        walkMode={walkMode}
        cutawayAbove={cutawayAbove}
        muted={muted}
        isTouringCompletedHouse={isTouringCompletedHouse}
        inspectionReport={inspectionReport}
        cloudSignedIn={cloudSignedIn}
        onSelectSimSpeed={onSelectSimSpeed}
        onInspectSandbox={onInspectSandbox}
        onOpenInspection={onOpenInspection}
        onRepairCharred={onRepairCharred}
        onToggleCutaway={onToggleCutaway}
        onToggleWalkMode={onToggleWalkMode}
        onToggleLighting={onToggleLighting}
        onFocusLot={onFocusLot}
        onToggleMute={onToggleMute}
        onOpenPhotoMode={() => setPhotoMode(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenCloudSaves={onOpenCloudSaves}
        onPauseGame={onPauseGame}
      />

      <OnboardingOverlay
        visible={screenState === 'playing' && gameMode === 'career' && !settingsModalOpen}
        placements={gameState.sandboxPlacements}
        inspectedOnce={Boolean(inspectionReport)}
      />

      <TouchWalkJoystick
        visible={screenState === 'playing' && walkMode && isCoarsePointer}
        stickRef={virtualMoveStickRef}
      />

      {screenState === 'playing' && touchPreview && (
        <div
          role="region"
          aria-label="Touch placement confirmation"
          className="fixed bottom-16 inset-x-4 z-30 pointer-events-none flex justify-center"
        >
          <div className="pointer-events-auto bg-[#161c24]/96 border border-[#d4a36a]/55 rounded-xl px-3 py-2 shadow-2xl flex items-center gap-2">
            <span className="text-xs font-semibold text-white max-w-[140px] truncate">
              {touchPreview.label}
            </span>
            <button
              type="button"
              onClick={onConfirmTouchPreview}
              className="min-h-[44px] px-3.5 rounded-lg bg-[#34d399] hover:bg-[#4ade80] text-[#0d1f16] text-xs font-bold cursor-pointer"
            >
              ✓ Confirm
            </button>
            <button
              type="button"
              onClick={onRotateTool}
              className="min-h-[44px] px-3 rounded-lg bg-[#1e2631] hover:bg-[#283342] border border-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              ↻ Rotate
            </button>
            <button
              type="button"
              onClick={onCancelTouchPreview}
              className="min-h-[44px] px-3 rounded-lg bg-[#3b1f22] hover:bg-[#4f282c] border border-[#f87171]/40 text-xs font-semibold text-[#fecaca] cursor-pointer"
            >
              ✕ Cancel
            </button>
          </div>
        </div>
      )}

      {screenState === 'playing' && !isTouringCompletedHouse && (
        <ContractCard
          dockCollapsed={dockCollapsed}
          villageDay={villageDay}
          villageStats={villageStats}
          contracts={contracts}
          activeContract={activeContract}
          completedContractCount={completedContractCount}
          dailyRequests={dailyRequests}
          reducedMotion={settings.reducedMotion}
        />
      )}

      {screenState === 'playing' && pendingDispatch && (
        <DispatchModal
          pendingDispatch={pendingDispatch}
          dockCollapsed={dockCollapsed}
          gameMode={gameMode}
          budget={gameState.budget}
          reducedMotion={settings.reducedMotion}
          onResolveDispatch={onResolveDispatch}
        />
      )}

      {screenState === 'playing' && (statusBanner || hoverInfo) && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed z-10 pointer-events-none flex justify-center ${
            dockCollapsed
              ? 'bottom-16 sm:bottom-4 inset-x-4'
              : 'bottom-4 left-4 md:left-[312px] right-4 sm:right-[300px]'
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

      {screenState === 'paused' && (
        <PauseMenu
          gameMode={gameMode}
          budget={gameState.budget}
          villageStats={villageStats}
          completedContractCount={completedContractCount}
          totalContractsCount={contracts.length}
          unlockedAchievementsCount={unlockedAchievements.length}
          totalAchievementsCount={ACHIEVEMENTS.length}
          reducedMotion={settings.reducedMotion}
          onResumeGame={onResumeGame}
          onOpenSettings={() => setSettingsModalOpen(true)}
          onOpenAchievements={() => setAchievementsModalOpen(true)}
          onOpenGallery={() => setGalleryModalOpen(true)}
          onOpenPhotoMode={() => {
            onResumeGame();
            setPhotoMode(true);
          }}
          onSwitchToSandbox={onSwitchToSandbox}
          onOpenCloudSaves={onOpenCloudSaves}
          onRestartGame={onRestartGame}
          onReturnToTitle={onReturnToTitle}
        />
      )}

      <VictoryModal
        screenState={screenState}
        inspectionReport={inspectionReport}
        charterVictoryOpen={charterVictoryOpen}
        villageStats={villageStats}
        onTourHouse={onTourHouse}
        onStartCareer={onStartCareer}
        onContinueEndless={onContinueEndless}
        onDismissCharterVictory={onDismissCharterVictory}
      />

      <BlueprintModal
        open={blueprintModalOpen}
        placements={gameState.sandboxPlacements}
        activeBlueprint={activeBlueprint}
        onSelectBlueprint={setActiveBlueprint}
        onClose={() => setBlueprintModalOpen(false)}
      />

      <AchievementsModal
        open={achievementsModalOpen}
        unlockedIds={new Set(unlockedAchievements)}
        onClose={() => setAchievementsModalOpen(false)}
      />

      <GalleryModal
        open={galleryModalOpen}
        currentPlacements={gameState.sandboxPlacements}
        simSeed={gameState.simSeed}
        onLoadBuild={onLoadGalleryBuild}
        onShareExported={() => recordAnalyticsEvent('share_code_exported')}
        onShareImported={() => recordAnalyticsEvent('share_code_imported')}
        onClose={() => setGalleryModalOpen(false)}
      />

      <SettingsModal
        open={settingsModalOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={() => setSettingsModalOpen(false)}
      />
    </div>
  );
};
