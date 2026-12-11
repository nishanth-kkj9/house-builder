import { create } from 'zustand';
import type { HoverInfo, WorldPopupAnchor } from '../components/HouseViewport';
import { constructionAudio } from '../game/audio';
import { villageAudio2 } from '../game/audio2';
import {
  SANDBOX_BUDGET,
  STORAGE_KEY,
  createInitialGameState,
  type ConstructionGameState,
  type GameScreenState,
  type InspectionReport,
  type LightingPreset,
  type PlotFocusId,
} from '../game/constructionRules';
import {
  CAREER_STARTING_BUDGET,
  type ActiveMayorBuff,
  type GameMode,
  type MayorDispatchEvent,
  type SimSpeed,
} from '../game/villageGameplay';
import type { SchematicBlueprintV1 } from '../game/blueprint';
import {
  loadUnlockedAchievements,
  saveUnlockedAchievements,
  type AchievementId,
} from '../game/achievements';
import type { DailyRequest } from '../game/dailyRequests';
import {
  loadSettings,
  saveSettings,
  type GameSettings,
} from './settings';

export type BannerTone = 'info' | 'warn' | 'success';

export interface StatusBannerState {
  text: string;
  tone: BannerTone;
}

export interface IncomePopupState {
  amount: number;
  key: number;
}

function getInitialUrlFlags(): { autostart: boolean; mode: GameMode } {
  if (typeof window === 'undefined') {
    return { autostart: false, mode: 'career' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    autostart: params.get('autostart') === '1',
    mode: params.get('mode') === 'sandbox' ? 'sandbox' : 'career',
  };
}

function hasLocalSavedKey(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

const initialFlags = getInitialUrlFlags();
const initialBudget =
  initialFlags.mode === 'sandbox' ? SANDBOX_BUDGET : CAREER_STARTING_BUDGET;
const initialSettings = loadSettings();
constructionAudio.setVolume(initialSettings.master * initialSettings.sfx);
villageAudio2.applySettings({
  master: initialSettings.master,
  music: initialSettings.music,
  sfx: initialSettings.sfx,
  ambience: initialSettings.ambience,
  muted: false,
});

export interface FireHazardState {
  placementId: string;
  partName: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  clicksRemaining: number;
  secondsRemaining: number;
}

export interface GameStoreState {
  screenState: GameScreenState;
  gameMode: GameMode;
  gameState: ConstructionGameState;
  settings: GameSettings;
  completedContractIds: string[];
  dailyRequests: DailyRequest[];
  lightingPreset: LightingPreset;
  autoCycleSky: boolean;
  villageDay: number;
  walkMode: boolean;
  cutawayAbove: boolean;
  muted: boolean;
  dockCollapsed: boolean;
  hasSavedBuild: boolean;
  activePlotFocus: PlotFocusId;
  focusTrigger: number;
  rendererEpoch: number;
  hoverInfo: HoverInfo | null;
  statusBanner: StatusBannerState | null;
  inspectionReport: InspectionReport | null;
  isTouringCompletedHouse: boolean;
  movingPlacementId: string | null;
  historyCount: number;
  redoCount: number;
  simSpeed: SimSpeed;
  incomeProgress: number;
  lastIncomePopup: IncomePopupState | null;
  activeBuff: ActiveMayorBuff | null;
  pendingDispatch: MayorDispatchEvent | null;
  expressTruckReady: boolean;
  worldPopups: WorldPopupAnchor[];
  charterVictoryOpen: boolean;
  charterVictoryDismissed: boolean;
  celebrationTrigger: number;
  stressOverlay: boolean;
  dragBuildEnabled: boolean;
  activeBlueprint: SchematicBlueprintV1 | null;
  blueprintModalOpen: boolean;
  agentHappinessDelta: number;
  stormRemainingSec: number;
  fireHazard: FireHazardState | null;
  charredPlacementIds: string[];
  firesExtinguished: number;
  unlockedAchievements: AchievementId[];
  achievementsModalOpen: boolean;
  galleryModalOpen: boolean;
  photoMode: boolean;
  photoDofEnabled: boolean;
  photoCaptureNonce: number;
  settingsModalOpen: boolean;

  setScreenState: (screen: GameScreenState) => void;
  setGameMode: (mode: GameMode) => void;
  setGameState: (
    updater:
      | ConstructionGameState
      | ((prev: ConstructionGameState) => ConstructionGameState),
  ) => void;
  updateSettings: (
    updater: Partial<GameSettings> | ((prev: GameSettings) => GameSettings),
  ) => void;
  setCompletedContractIds: (
    updater: string[] | ((prev: string[]) => string[]),
  ) => void;
  setLightingPreset: (
    updater: LightingPreset | ((prev: LightingPreset) => LightingPreset),
  ) => void;
  setAutoCycleSky: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setVillageDay: (updater: number | ((prev: number) => number)) => void;
  setWalkMode: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setCutawayAbove: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setMuted: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setDockCollapsed: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setHasSavedBuild: (has: boolean) => void;
  setActivePlotFocus: (plot: PlotFocusId) => void;
  bumpFocusTrigger: () => void;
  bumpRendererEpoch: () => void;
  setHoverInfo: (info: HoverInfo | null) => void;
  setStatusBanner: (banner: StatusBannerState | null) => void;
  setInspectionReport: (report: InspectionReport | null) => void;
  setIsTouringCompletedHouse: (touring: boolean) => void;
  setMovingPlacementId: (
    updater: string | null | ((prev: string | null) => string | null),
  ) => void;
  setHistoryCounts: (history: number, redo?: number) => void;
  setHistoryCount: (count: number) => void;
  setRedoCount: (count: number) => void;
  setSimSpeed: (speed: SimSpeed) => void;
  setIncomeProgress: (progress: number) => void;
  setLastIncomePopup: (popup: IncomePopupState | null) => void;
  setActiveBuff: (
    updater: ActiveMayorBuff | null | ((prev: ActiveMayorBuff | null) => ActiveMayorBuff | null),
  ) => void;
  setPendingDispatch: (dispatch: MayorDispatchEvent | null) => void;
  setExpressTruckReady: (ready: boolean) => void;
  setWorldPopups: (
    updater: WorldPopupAnchor[] | ((prev: WorldPopupAnchor[]) => WorldPopupAnchor[]),
  ) => void;
  setCharterVictoryOpen: (open: boolean) => void;
  setCharterVictoryDismissed: (dismissed: boolean) => void;
  bumpCelebrationTrigger: () => void;
  setStressOverlay: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setDragBuildEnabled: (updater: boolean | ((prev: boolean) => boolean)) => void;
  setActiveBlueprint: (bp: SchematicBlueprintV1 | null) => void;
  setBlueprintModalOpen: (open: boolean) => void;
  setDailyRequests: (
    updater: DailyRequest[] | ((prev: DailyRequest[]) => DailyRequest[]),
  ) => void;
  setAgentHappinessDelta: (delta: number) => void;
  setStormRemainingSec: (sec: number) => void;
  setFireHazard: (
    updater: FireHazardState | null | ((prev: FireHazardState | null) => FireHazardState | null),
  ) => void;
  setCharredPlacementIds: (
    updater: string[] | ((prev: string[]) => string[]),
  ) => void;
  incrementFiresExtinguished: () => void;
  setUnlockedAchievements: (ids: AchievementId[]) => void;
  setAchievementsModalOpen: (open: boolean) => void;
  setGalleryModalOpen: (open: boolean) => void;
  setPhotoMode: (open: boolean) => void;
  setPhotoDofEnabled: (updater: boolean | ((prev: boolean) => boolean)) => void;
  triggerPhotoCapture: () => void;
  setSettingsModalOpen: (open: boolean) => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  screenState: initialFlags.autostart ? 'playing' : 'title',
  gameMode: initialFlags.mode,
  gameState: {
    ...createInitialGameState(),
    budget: initialBudget,
    startingBudget: initialBudget,
  },
  settings: initialSettings,
  completedContractIds: [],
  dailyRequests: [],
  lightingPreset: 'morning',
  autoCycleSky: false,
  villageDay: 1,
  walkMode: false,
  cutawayAbove: false,
  muted: false,
  dockCollapsed: false,
  hasSavedBuild: hasLocalSavedKey(),
  activePlotFocus: 'center',
  focusTrigger: 0,
  rendererEpoch: 0,
  hoverInfo: null,
  statusBanner: null,
  inspectionReport: null,
  isTouringCompletedHouse: false,
  movingPlacementId: null,
  historyCount: 0,
  redoCount: 0,
  simSpeed: 1,
  incomeProgress: 0,
  lastIncomePopup: null,
  activeBuff: null,
  pendingDispatch: null,
  expressTruckReady: true,
  worldPopups: [],
  charterVictoryOpen: false,
  charterVictoryDismissed: false,
  celebrationTrigger: 0,
  stressOverlay: false,
  dragBuildEnabled: false,
  activeBlueprint: null,
  blueprintModalOpen: false,
  agentHappinessDelta: 0,
  stormRemainingSec: 0,
  fireHazard: null,
  charredPlacementIds: [],
  firesExtinguished: 0,
  unlockedAchievements: Array.from(loadUnlockedAchievements()),
  achievementsModalOpen: false,
  galleryModalOpen: false,
  photoMode: false,
  photoDofEnabled: false,
  photoCaptureNonce: 0,
  settingsModalOpen: false,

  setScreenState: (screenState) => set({ screenState }),
  setGameMode: (gameMode) => set({ gameMode }),
  setGameState: (updater) =>
    set((s) => ({
      gameState: typeof updater === 'function' ? updater(s.gameState) : updater,
    })),
  updateSettings: (updater) =>
    set((s) => {
      const merged =
        typeof updater === 'function' ? updater(s.settings) : { ...s.settings, ...updater };
      const saved = saveSettings(merged);
      constructionAudio.setVolume(saved.master * saved.sfx);
      villageAudio2.applySettings({
        master: saved.master,
        music: saved.music,
        sfx: saved.sfx,
        ambience: saved.ambience,
        muted: s.muted,
      });
      return { settings: saved };
    }),
  setCompletedContractIds: (updater) =>
    set((s) => ({
      completedContractIds:
        typeof updater === 'function' ? updater(s.completedContractIds) : updater,
    })),
  setLightingPreset: (updater) =>
    set((s) => ({
      lightingPreset:
        typeof updater === 'function' ? updater(s.lightingPreset) : updater,
    })),
  setAutoCycleSky: (updater) =>
    set((s) => ({
      autoCycleSky: typeof updater === 'function' ? updater(s.autoCycleSky) : updater,
    })),
  setVillageDay: (updater) =>
    set((s) => ({
      villageDay: typeof updater === 'function' ? updater(s.villageDay) : updater,
    })),
  setWalkMode: (updater) =>
    set((s) => ({
      walkMode: typeof updater === 'function' ? updater(s.walkMode) : updater,
    })),
  setCutawayAbove: (updater) =>
    set((s) => ({
      cutawayAbove: typeof updater === 'function' ? updater(s.cutawayAbove) : updater,
    })),
  setMuted: (updater) =>
    set((s) => ({
      muted: typeof updater === 'function' ? updater(s.muted) : updater,
    })),
  setDockCollapsed: (updater) =>
    set((s) => ({
      dockCollapsed: typeof updater === 'function' ? updater(s.dockCollapsed) : updater,
    })),
  setHasSavedBuild: (hasSavedBuild) => set({ hasSavedBuild }),
  setActivePlotFocus: (activePlotFocus) => set({ activePlotFocus }),
  bumpFocusTrigger: () => set((s) => ({ focusTrigger: s.focusTrigger + 1 })),
  bumpRendererEpoch: () => set((s) => ({ rendererEpoch: s.rendererEpoch + 1 })),
  setHoverInfo: (hoverInfo) => set({ hoverInfo }),
  setStatusBanner: (statusBanner) => set({ statusBanner }),
  setInspectionReport: (inspectionReport) => set({ inspectionReport }),
  setIsTouringCompletedHouse: (isTouringCompletedHouse) => set({ isTouringCompletedHouse }),
  setMovingPlacementId: (updater) =>
    set((s) => ({
      movingPlacementId:
        typeof updater === 'function' ? updater(s.movingPlacementId) : updater,
    })),
  setHistoryCounts: (historyCount, redoCount) =>
    set((s) => ({
      historyCount,
      redoCount: redoCount ?? s.redoCount,
    })),
  setHistoryCount: (historyCount) => set({ historyCount }),
  setRedoCount: (redoCount) => set({ redoCount }),
  setSimSpeed: (simSpeed) => set({ simSpeed }),
  setIncomeProgress: (incomeProgress) => set({ incomeProgress }),
  setLastIncomePopup: (lastIncomePopup) => set({ lastIncomePopup }),
  setActiveBuff: (updater) =>
    set((s) => ({
      activeBuff: typeof updater === 'function' ? updater(s.activeBuff) : updater,
    })),
  setPendingDispatch: (pendingDispatch) => set({ pendingDispatch }),
  setExpressTruckReady: (expressTruckReady) => set({ expressTruckReady }),
  setWorldPopups: (updater) =>
    set((s) => ({
      worldPopups: typeof updater === 'function' ? updater(s.worldPopups) : updater,
    })),
  setCharterVictoryOpen: (charterVictoryOpen) => set({ charterVictoryOpen }),
  setCharterVictoryDismissed: (charterVictoryDismissed) => set({ charterVictoryDismissed }),
  bumpCelebrationTrigger: () => set((s) => ({ celebrationTrigger: s.celebrationTrigger + 1 })),
  setStressOverlay: (updater) =>
    set((s) => ({
      stressOverlay: typeof updater === 'function' ? updater(s.stressOverlay) : updater,
    })),
  setDragBuildEnabled: (updater) =>
    set((s) => ({
      dragBuildEnabled: typeof updater === 'function' ? updater(s.dragBuildEnabled) : updater,
    })),
  setActiveBlueprint: (activeBlueprint) => set({ activeBlueprint }),
  setBlueprintModalOpen: (blueprintModalOpen) => set({ blueprintModalOpen }),
  setDailyRequests: (updater) =>
    set((s) => ({
      dailyRequests: typeof updater === 'function' ? updater(s.dailyRequests) : updater,
    })),
  setAgentHappinessDelta: (agentHappinessDelta) => set({ agentHappinessDelta }),
  setStormRemainingSec: (stormRemainingSec) => set({ stormRemainingSec }),
  setFireHazard: (updater) =>
    set((s) => ({
      fireHazard: typeof updater === 'function' ? updater(s.fireHazard) : updater,
    })),
  setCharredPlacementIds: (updater) =>
    set((s) => ({
      charredPlacementIds:
        typeof updater === 'function' ? updater(s.charredPlacementIds) : updater,
    })),
  incrementFiresExtinguished: () =>
    set((s) => ({ firesExtinguished: s.firesExtinguished + 1 })),
  setUnlockedAchievements: (unlockedAchievements) => {
    saveUnlockedAchievements(new Set(unlockedAchievements));
    set({ unlockedAchievements });
  },
  setAchievementsModalOpen: (achievementsModalOpen) => set({ achievementsModalOpen }),
  setGalleryModalOpen: (galleryModalOpen) => set({ galleryModalOpen }),
  setPhotoMode: (photoMode) => set({ photoMode }),
  setPhotoDofEnabled: (updater) =>
    set((s) => ({
      photoDofEnabled:
        typeof updater === 'function' ? updater(s.photoDofEnabled) : updater,
    })),
  triggerPhotoCapture: () => set((s) => ({ photoCaptureNonce: s.photoCaptureNonce + 1 })),
  setSettingsModalOpen: (settingsModalOpen) => set({ settingsModalOpen }),
}));
