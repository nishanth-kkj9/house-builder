import { useCallback, useEffect, useRef, useState } from 'react';
import { CloudSavesModal } from './components/CloudSavesModal';
import { GameHud } from './components/GameHud';
import { HouseViewport, type TouchPreviewState } from './components/HouseViewport';
import { OfflineIndicator } from './components/hud/PwaPrompts';
import { recordAnalyticsEvent } from './game/analytics';
import { decodeShareCode } from './game/shareCode';
import { useCloudSaves } from './hooks/useCloudSaves';
import { useGamepad } from './hooks/useGamepad';
import { useGameSim } from './hooks/useGameSim';
import { useHotkeys } from './hooks/useHotkeys';
import { usePersistence } from './hooks/usePersistence';
import { useGameStore } from './state/gameStore';

export default function App() {
  const screenState = useGameStore((s) => s.screenState);
  const gameMode = useGameStore((s) => s.gameMode);
  const gameState = useGameStore((s) => s.gameState);
  const lightingPreset = useGameStore((s) => s.lightingPreset);
  const walkMode = useGameStore((s) => s.walkMode);
  const cutawayAbove = useGameStore((s) => s.cutawayAbove);
  const activePlotFocus = useGameStore((s) => s.activePlotFocus);
  const focusTrigger = useGameStore((s) => s.focusTrigger);
  const rendererEpoch = useGameStore((s) => s.rendererEpoch);
  const movingPlacementId = useGameStore((s) => s.movingPlacementId);
  const historyCount = useGameStore((s) => s.historyCount);
  const redoCount = useGameStore((s) => s.redoCount);
  const simSpeed = useGameStore((s) => s.simSpeed);
  const expressTruckReady = useGameStore((s) => s.expressTruckReady);
  const worldPopups = useGameStore((s) => s.worldPopups);
  const celebrationTrigger = useGameStore((s) => s.celebrationTrigger);
  const stressOverlay = useGameStore((s) => s.stressOverlay);
  const dragBuildEnabled = useGameStore((s) => s.dragBuildEnabled);
  const activeBlueprint = useGameStore((s) => s.activeBlueprint);
  const settings = useGameStore((s) => s.settings);
  const fireHazard = useGameStore((s) => s.fireHazard);
  const charredPlacementIds = useGameStore((s) => s.charredPlacementIds);
  const stormRemainingSec = useGameStore((s) => s.stormRemainingSec);
  const photoMode = useGameStore((s) => s.photoMode);
  const photoDofEnabled = useGameStore((s) => s.photoDofEnabled);
  const photoCaptureNonce = useGameStore((s) => s.photoCaptureNonce);

  const setScreenState = useGameStore((s) => s.setScreenState);
  const setHoverInfo = useGameStore((s) => s.setHoverInfo);
  const setMovingPlacementId = useGameStore((s) => s.setMovingPlacementId);
  const setSimSpeed = useGameStore((s) => s.setSimSpeed);
  const setWalkMode = useGameStore((s) => s.setWalkMode);
  const setCharterVictoryOpen = useGameStore((s) => s.setCharterVictoryOpen);
  const setCharterVictoryDismissed = useGameStore((s) => s.setCharterVictoryDismissed);
  const setActiveBlueprint = useGameStore((s) => s.setActiveBlueprint);
  const setAgentHappinessDelta = useGameStore((s) => s.setAgentHappinessDelta);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const sim = useGameSim();
  const persistence = usePersistence({
    elapsedRef: sim.elapsedRef,
    showBanner: sim.showBanner,
  });
  const cloud = useCloudSaves({
    elapsedRef: sim.elapsedRef,
    lastCloudDigestRef: sim.lastCloudDigestRef,
    applyLoadedGameState: sim.applyLoadedGameState,
    showBanner: sim.showBanner,
  });

  const [touchPreview, setTouchPreview] = useState<TouchPreviewState | null>(null);
  const [gamepadActionNonce, setGamepadActionNonce] = useState(0);
  const virtualMoveStickRef = useRef({ x: 0, y: 0 });
  const virtualLookStickRef = useRef({ x: 0, y: 0 });
  const touchActionRef = useRef<{ confirm: () => void; cancel: () => void } | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = `${Math.round(settings.uiScale * 100)}%`;
    }
  }, [settings.uiScale]);

  const bootHandledRef = useRef(false);
  useEffect(() => {
    if (bootHandledRef.current || typeof window === 'undefined') return;
    bootHandledRef.current = true;
    recordAnalyticsEvent('session_start');
    const buildParam = new URLSearchParams(window.location.search).get('build');
    if (buildParam) {
      const decoded = decodeShareCode(buildParam);
      if (decoded.ok) {
        sim.applyLoadedGameState(
          decoded.state,
          `Loaded shared village from link (${decoded.placementCount} parts)!`,
          { mode: 'sandbox' },
        );
      }
    }
  }, [sim]);

  const handleContinueSavedGame = useCallback(async () => {
    if (await cloud.tryLoadLatestCloudBuild()) {
      return;
    }
    const localSaved = await persistence.readContinueLocal();
    if (!localSaved) {
      sim.startGame('career');
      return;
    }
    sim.applyLoadedGameState(localSaved.state, 'Loaded your saved neighborhood build.', {
      mode: localSaved.mode,
      completedIds: localSaved.completedIds,
    });
  }, [cloud, persistence, sim]);

  useGamepad({
    moveStickRef: virtualMoveStickRef,
    lookStickRef: virtualLookStickRef,
    onPrimaryAction: () => setGamepadActionNonce((n) => n + 1),
    onRotateTool: sim.handleRotateTool,
    onSelectTool: sim.handleSelectTool,
    onToggleCutaway: sim.handleToggleCutaway,
    onSelectStory: sim.handleSelectStory,
  });

  useHotkeys({
    cloudModalOpen: cloud.cloudModalOpen,
    onCloseCloudModal: () => cloud.setCloudModalOpen(false),
    onStartGame: () => sim.startGame('career'),
    onCancelMove: sim.handleCancelMove,
    onToggleDock: sim.handleToggleDock,
    onToggleMute: sim.handleToggleMute,
    onCycleLighting: sim.handleCycleLighting,
    onToggleCutaway: sim.handleToggleCutaway,
    onToggleWalkMode: sim.handleToggleWalkMode,
    onFocusLot: sim.handleFocusLot,
    onSelectTool: sim.handleSelectTool,
    onRotateTool: sim.handleRotateTool,
    onUndoSandbox: sim.handleUndoSandbox,
    onRedoSandbox: sim.handleRedoSandbox,
    onSelectStory: sim.handleSelectStory,
  });

  return (
    <main className="relative w-full h-full overflow-hidden">
      <HouseViewport
        key={rendererEpoch}
        screenState={screenState}
        gameMode={gameMode}
        rankLevel={sim.villageStats.rank.level}
        simSpeed={simSpeed}
        expressTruckReady={expressTruckReady}
        worldPopups={worldPopups}
        gameState={gameState}
        lightingPreset={lightingPreset}
        walkMode={walkMode}
        cutawayAbove={cutawayAbove}
        activePlotFocus={activePlotFocus}
        focusTrigger={focusTrigger}
        movingPlacementId={movingPlacementId}
        ambientWalkerCount={sim.villageStats.ambientWalkerCount}
        celebrationTrigger={celebrationTrigger}
        stressOverlay={stressOverlay}
        dragBuildEnabled={dragBuildEnabled}
        activeBlueprint={activeBlueprint}
        reducedMotion={settings.reducedMotion}
        colorblindGhosts={settings.colorblindGhosts}
        fireHazard={fireHazard}
        charredPlacementIds={charredPlacementIds}
        quality={settings.quality}
        fov={settings.fov}
        photoMode={photoMode}
        photoDofEnabled={photoDofEnabled}
        photoCaptureNonce={photoCaptureNonce}
        stormRemainingSec={stormRemainingSec}
        seasonPalette={sim.seasonInfo}
        virtualMoveStickRef={virtualMoveStickRef}
        virtualLookStickRef={virtualLookStickRef}
        touchActionRef={touchActionRef}
        onTouchPreviewChange={setTouchPreview}
        gamepadActionNonce={gamepadActionNonce}
        onAutoDowngradeQuality={() => {
          updateSettings({ quality: 'low' });
          sim.showBanner('Switched graphics quality to Low for smoother FPS.', 'info', 2600);
        }}
        onPhotoCaptured={() => sim.showBanner('Photo saved with watermark!', 'success', 2400)}
        onAttemptPlaceSandbox={sim.handleAttemptPlaceSandbox}
        onAttemptBatchPlace={sim.handleAttemptBatchPlace}
        onClearActiveBlueprint={() => setActiveBlueprint(null)}
        onRoomEnclosed={sim.handleRoomEnclosed}
        onAttemptDemolishSandbox={sim.handleAttemptDemolishSandbox}
        onSelectMoveTarget={sim.handleSelectMoveTarget}
        onAttemptCompleteMove={sim.handleAttemptCompleteMove}
        onInteractActor={sim.handleInteractActor}
        onAgentMoodDelta={setAgentHappinessDelta}
        onHoverChange={setHoverInfo}
        onSimTick={sim.handleSimTick}
        onFatalRenderError={sim.handleFatalRenderError}
      />

      <GameHud
        seasonLabel={sim.seasonInfo.label}
        villageStats={sim.villageStats}
        contracts={sim.contractEval.contracts}
        activeContract={sim.contractEval.activeContract}
        completedContractCount={sim.contractEval.completedCount}
        cloudSignedIn={Boolean(cloud.user)}
        cloudProjectsCount={cloud.cloudProjects.length}
        touchPreview={touchPreview}
        virtualMoveStickRef={virtualMoveStickRef}
        onConfirmTouchPreview={() => touchActionRef.current?.confirm()}
        onCancelTouchPreview={() => touchActionRef.current?.cancel()}
        onStartCareer={() => sim.startGame('career')}
        onStartSandbox={() => sim.startGame('sandbox')}
        onSwitchToSandbox={sim.handleSwitchToSandbox}
        onContinueSavedGame={() => void handleContinueSavedGame()}
        onResumeGame={() => setScreenState('playing')}
        onPauseGame={() => {
          setMovingPlacementId(null);
          document.exitPointerLock?.();
          setScreenState('paused');
        }}
        onRestartGame={() => sim.startGame(gameMode)}
        onReturnToTitle={() => {
          setMovingPlacementId(null);
          document.exitPointerLock?.();
          setWalkMode(false);
          setScreenState('title');
        }}
        onSelectPhase={sim.handleSelectPhase}
        onSelectTool={sim.handleSelectTool}
        onSelectStyle={sim.handleSelectStyle}
        onRotateTool={sim.handleRotateTool}
        onSelectStory={sim.handleSelectStory}
        onSelectPlotFocus={sim.handleSelectPlotFocus}
        onSelectSimSpeed={(spd) => setSimSpeed(spd)}
        onResolveDispatch={sim.handleResolveDispatch}
        onContinueEndless={() => {
          setCharterVictoryOpen(false);
          setCharterVictoryDismissed(true);
          sim.handleSwitchToSandbox();
        }}
        onDismissCharterVictory={() => {
          setCharterVictoryOpen(false);
          setCharterVictoryDismissed(true);
        }}
        onUndoSandbox={sim.handleUndoSandbox}
        onRedoSandbox={sim.handleRedoSandbox}
        undoAvailable={gameState.sandboxPlacements.length > 0 || historyCount > 0}
        redoAvailable={redoCount > 0}
        onCancelMove={sim.handleCancelMove}
        onApplySandboxPreset={sim.handleApplySandboxPreset}
        onInspectSandbox={sim.handleInspectSandbox}
        onToggleLighting={sim.handleCycleLighting}
        onToggleCutaway={sim.handleToggleCutaway}
        onToggleWalkMode={sim.handleToggleWalkMode}
        onFocusLot={sim.handleFocusLot}
        onToggleMute={sim.handleToggleMute}
        onToggleDock={sim.handleToggleDock}
        onTourHouse={sim.handleTourHouse}
        onOpenInspection={() => setScreenState('gameover')}
        onOpenCloudSaves={cloud.openCloudSavesModal}
        onRepairCharred={sim.handleRepairCharred}
        onLoadGalleryBuild={(loadedState, label) => {
          sim.applyLoadedGameState(loadedState, label, { mode: 'sandbox' });
        }}
      />

      <OfflineIndicator />

      <CloudSavesModal
        open={cloud.cloudModalOpen}
        authReady={cloud.authReady}
        user={cloud.user}
        authBusy={cloud.authBusy}
        authError={cloud.authError}
        isEmbeddedIframe={cloud.isEmbeddedIframe}
        projects={cloud.cloudProjects}
        loadingProjects={cloud.loadingCloudProjects}
        savingProject={cloud.savingCloudProject}
        actionError={cloud.cloudActionError}
        localSlots={persistence.localSlots}
        loadingLocalSlots={persistence.loadingLocalSlots}
        currentPartsCount={gameState.sandboxPlacements.length}
        onClose={() => cloud.setCloudModalOpen(false)}
        onSignIn={() => void cloud.signInWithGoogle()}
        onSignInRedirect={() => void cloud.signInWithGoogleRedirect()}
        onCancelSignIn={cloud.cancelSignIn}
        onSignOut={() => void cloud.signOutUser()}
        onRefresh={() => void cloud.refreshCloudProjects()}
        onSaveNew={cloud.handleSaveNewCloudProject}
        onOverwrite={cloud.handleOverwriteCloudProject}
        onLoad={cloud.handleLoadCloudProject}
        onRename={cloud.handleRenameCloudProject}
        onDelete={cloud.handleDeleteCloudProject}
        onRefreshLocal={persistence.refreshLocalSlots}
        onSaveLocalSlot={persistence.handleSaveLocalSlot}
        onLoadLocalSlot={async (slotId) => {
          await persistence.handleLoadLocalSlot(slotId, (loaded, notice, opts) => {
            sim.applyLoadedGameState(loaded, notice, opts);
            cloud.setCloudModalOpen(false);
          });
        }}
        onDeleteLocalSlot={persistence.handleDeleteLocalSlot}
      />
    </main>
  );
}
