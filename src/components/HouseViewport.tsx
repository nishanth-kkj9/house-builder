import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import {
  computeDecorations,
  serializeDecorationsKey,
} from '../game/adjacency';
import {
  MAX_VILLAGE_AGENTS,
  createAgentPool,
  stepAgents,
  summarizeAgentPopulation,
  type AgentState,
} from '../game/agents';
import {
  computeDragTargets,
  resolveSchematicEntries,
  type SchematicBlueprintV1,
} from '../game/blueprint';
import {
  PART_DEFINITIONS,
  PLOT_CONFIGS,
  canPlaceSandboxPart,
  createTitleShowcasePlacements,
  getStoryBaseY,
  isIndoorAnimalPart,
  isIndoorPlantPart,
  isInteriorPart,
  resolveSandboxPlacementTarget,
  type ConstructionGameState,
  type ExteriorStyleId,
  type GameScreenState,
  type LightingPreset,
  type PartType,
  type PlotFocusId,
  type SandboxPlacement,
  type SandboxTarget,
} from '../game/constructionRules';
import {
  InstancedPartManager,
  buildBvhPickTarget,
  getPartAccentColorHex,
  isInstancedPartType,
  resolveBvhHitPlacementId,
  type BvhPickTarget,
} from '../game/instancedParts';
import {
  buildAmbientCitizen,
  buildConstructionPartMesh,
  buildJobsiteProps,
  createMaterialLibrary,
  disposeGroupResources,
  disposePartCache,
  type MaterialLibrary,
} from '../game/models';
import { buildWalkableGraph, type WalkableGraph } from '../game/pathfinding';
import { createPostFxController } from '../game/postFx';
import { detectEnclosedRooms, type EnclosedRoom } from '../game/rooms';
import { getSeasonForDay, type SeasonPalette } from '../game/seasons';
import { collectDemolishCascade, computeSupportGraph } from '../game/supportGraph';
import { createProceduralTextures } from '../game/textures';
import {
  evaluatePlacementSynergy,
  getPlotIdForCoord,
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  type GameMode,
  type SimSpeed,
} from '../game/villageGameplay';
import type { QualityPreset } from '../state/settings';

export interface HoverInfo {
  gx?: number;
  gz?: number;
  label: string;
  valid: boolean;
  reason?: string;
}

export interface WorldPopupAnchor {
  id: string;
  worldX: number;
  worldY: number;
  worldZ: number;
  text: string;
  tone: 'gold' | 'thought' | 'info';
}

export interface TouchPreviewState {
  label: string;
  valid: boolean;
  actionKind: 'place' | 'move' | 'demolish';
}

interface HouseViewportProps {
  screenState: GameScreenState;
  gameMode: GameMode;
  rankLevel: number;
  simSpeed: SimSpeed;
  expressTruckReady: boolean;
  worldPopups: WorldPopupAnchor[];
  gameState: ConstructionGameState;
  lightingPreset: LightingPreset;
  walkMode: boolean;
  cutawayAbove: boolean;
  activePlotFocus: PlotFocusId;
  focusTrigger: number;
  movingPlacementId: string | null;
  ambientWalkerCount: number;
  celebrationTrigger: number;
  stressOverlay?: boolean;
  dragBuildEnabled?: boolean;
  activeBlueprint?: SchematicBlueprintV1 | null;
  reducedMotion?: boolean;
  colorblindGhosts?: boolean;
  fireHazard?: {
    placementId: string;
    partName: string;
    worldX: number;
    worldY: number;
    worldZ: number;
    clicksRemaining: number;
  } | null;
  charredPlacementIds?: string[];
  quality?: QualityPreset;
  fov?: number;
  photoMode?: boolean;
  photoDofEnabled?: boolean;
  photoCaptureNonce?: number;
  stormRemainingSec?: number;
  seasonPalette?: SeasonPalette;
  virtualMoveStickRef?: React.MutableRefObject<{ x: number; y: number }>;
  virtualLookStickRef?: React.MutableRefObject<{ x: number; y: number }>;
  touchActionRef?: React.MutableRefObject<{ confirm: () => void; cancel: () => void } | null>;
  onTouchPreviewChange?: (preview: TouchPreviewState | null) => void;
  gamepadActionNonce?: number;
  onAutoDowngradeQuality?: () => void;
  onPhotoCaptured?: () => void;
  onAttemptPlaceSandbox: (target: SandboxTarget) => void;
  onAttemptBatchPlace?: (
    entries: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }>,
    label?: string,
  ) => void;
  onClearActiveBlueprint?: () => void;
  onRoomEnclosed?: (room: EnclosedRoom) => void;
  onAttemptDemolishSandbox: (placementId: string) => void;
  onSelectMoveTarget: (placementId: string) => void;
  onAttemptCompleteMove: (placementId: string, target: SandboxTarget) => void;
  onInteractActor: (
    kind: 'truck' | 'citizen' | 'fire',
    actorIndex: number,
    worldPos: { x: number; y: number; z: number },
    thoughtOverride?: string,
  ) => void;
  onAgentMoodDelta?: (delta: number) => void;
  onHoverChange: (info: HoverInfo | null) => void;
  onSimTick: (dt: number) => void;
  onFatalRenderError?: () => void;
}

interface AnimatedPartEntry {
  group: THREE.Group;
  targetY: number;
  velocityY: number;
  squash: number;
  settled: boolean;
}

interface ParticleState {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

// Reusable scratch math objects (zero GC inside render loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _activeStoryPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const HouseViewport: React.FC<HouseViewportProps> = ({
  screenState,
  gameMode,
  rankLevel,
  simSpeed,
  expressTruckReady,
  worldPopups,
  gameState,
  lightingPreset,
  walkMode,
  cutawayAbove,
  activePlotFocus,
  focusTrigger,
  movingPlacementId,
  ambientWalkerCount,
  celebrationTrigger,
  stressOverlay = false,
  dragBuildEnabled = false,
  activeBlueprint = null,
  reducedMotion = false,
  colorblindGhosts = false,
  fireHazard = null,
  charredPlacementIds = [],
  quality = 'auto',
  fov = 45,
  photoMode = false,
  photoDofEnabled = false,
  photoCaptureNonce = 0,
  stormRemainingSec = 0,
  seasonPalette = getSeasonForDay(1),
  virtualMoveStickRef,
  virtualLookStickRef,
  touchActionRef,
  onTouchPreviewChange,
  gamepadActionNonce = 0,
  onAutoDowngradeQuality,
  onPhotoCaptured,
  onAttemptPlaceSandbox,
  onAttemptBatchPlace,
  onClearActiveBlueprint,
  onRoomEnclosed,
  onAttemptDemolishSandbox,
  onSelectMoveTarget,
  onAttemptCompleteMove,
  onInteractActor,
  onAgentMoodDelta,
  onHoverChange,
  onSimTick,
  onFatalRenderError,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const popupElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const perfOverlayRef = useRef<HTMLDivElement | null>(null);
  const cursorChipRef = useRef<HTMLDivElement | null>(null);
  const devPerfVisibleRef = useRef(false);

  // Refs synced from React props so the Three.js loop never remounts
  const screenRef = useRef<GameScreenState>(screenState);
  const gameModeRef = useRef<GameMode>(gameMode);
  const rankLevelRef = useRef<number>(rankLevel);
  const simSpeedRef = useRef<SimSpeed>(simSpeed);
  const expressTruckReadyRef = useRef<boolean>(expressTruckReady);
  const worldPopupsRef = useRef<WorldPopupAnchor[]>(worldPopups);
  const gameRef = useRef<ConstructionGameState>(gameState);
  const lightingRef = useRef<LightingPreset>(lightingPreset);
  const walkModeRef = useRef<boolean>(walkMode);
  const cutawayAboveRef = useRef<boolean>(cutawayAbove);
  const plotFocusRef = useRef<PlotFocusId>(activePlotFocus);
  const movingPlacementIdRef = useRef<string | null>(movingPlacementId);
  const ambientWalkerCountRef = useRef<number>(ambientWalkerCount);
  const stressOverlayRef = useRef<boolean>(stressOverlay);
  const dragBuildEnabledRef = useRef<boolean>(dragBuildEnabled);
  const activeBlueprintRef = useRef<SchematicBlueprintV1 | null>(activeBlueprint);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const colorblindGhostsRef = useRef<boolean>(colorblindGhosts);
  const fireHazardRef = useRef(fireHazard);
  const charredIdsRef = useRef<string[]>(charredPlacementIds);
  const qualityRef = useRef<QualityPreset>(quality);
  const fovRef = useRef<number>(fov);
  const photoModeRef = useRef<boolean>(photoMode);
  const photoDofRef = useRef<boolean>(photoDofEnabled);
  const photoCaptureNonceRef = useRef<number>(photoCaptureNonce);
  const stormRemainingRef = useRef<number>(stormRemainingSec);
  const seasonPaletteRef = useRef<SeasonPalette>(seasonPalette);
  const gamepadActionNonceRef = useRef<number>(gamepadActionNonce);
  const callbacksRef = useRef({
    onTouchPreviewChange,
    onAutoDowngradeQuality,
    onPhotoCaptured,
    onAttemptPlaceSandbox,
    onAttemptBatchPlace,
    onClearActiveBlueprint,
    onRoomEnclosed,
    onAttemptDemolishSandbox,
    onSelectMoveTarget,
    onAttemptCompleteMove,
    onInteractActor,
    onAgentMoodDelta,
    onHoverChange,
    onSimTick,
    onFatalRenderError,
  });

  screenRef.current = screenState;
  gameModeRef.current = gameMode;
  rankLevelRef.current = rankLevel;
  simSpeedRef.current = simSpeed;
  expressTruckReadyRef.current = expressTruckReady;
  worldPopupsRef.current = worldPopups;
  gameRef.current = gameState;
  lightingRef.current = lightingPreset;
  walkModeRef.current = walkMode;
  cutawayAboveRef.current = cutawayAbove;
  plotFocusRef.current = activePlotFocus;
  movingPlacementIdRef.current = movingPlacementId;
  ambientWalkerCountRef.current = ambientWalkerCount;
  stressOverlayRef.current = stressOverlay;
  dragBuildEnabledRef.current = dragBuildEnabled;
  activeBlueprintRef.current = activeBlueprint;
  reducedMotionRef.current = reducedMotion;
  colorblindGhostsRef.current = colorblindGhosts;
  fireHazardRef.current = fireHazard;
  charredIdsRef.current = charredPlacementIds;
  qualityRef.current = quality;
  fovRef.current = fov;
  photoModeRef.current = photoMode;
  photoDofRef.current = photoDofEnabled;
  photoCaptureNonceRef.current = photoCaptureNonce;
  stormRemainingRef.current = stormRemainingSec;
  seasonPaletteRef.current = seasonPalette;
  gamepadActionNonceRef.current = gamepadActionNonce;
  callbacksRef.current = {
    onTouchPreviewChange,
    onAutoDowngradeQuality,
    onPhotoCaptured,
    onAttemptPlaceSandbox,
    onAttemptBatchPlace,
    onClearActiveBlueprint,
    onRoomEnclosed,
    onAttemptDemolishSandbox,
    onSelectMoveTarget,
    onAttemptCompleteMove,
    onInteractActor,
    onAgentMoodDelta,
    onHoverChange,
    onSimTick,
    onFatalRenderError,
  };

  // Trigger camera focus smoothly when user switches plots, presses Focus [F], or starts game
  const cameraLerpTargetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    look: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(10.5, 8.6, 12.6),
    look: new THREE.Vector3(0, 1.1, 0.4),
  });

  const prevFocusTriggerRef = useRef(focusTrigger);
  const prevScreenRef = useRef<GameScreenState>(screenState);

  useEffect(() => {
    if (focusTrigger !== prevFocusTriggerRef.current) {
      prevFocusTriggerRef.current = focusTrigger;
      const storyLift = Math.max(0, (gameRef.current.activeStory - 1) * 1.4);
      if (activePlotFocus === 'all') {
        cameraLerpTargetRef.current.pos.set(0, 26.5 + storyLift * 0.5, 46.0);
        cameraLerpTargetRef.current.look.set(0, 1.5 + storyLift * 0.45, -6.0);
      } else {
        const cfg = PLOT_CONFIGS[activePlotFocus];
        cameraLerpTargetRef.current.pos.set(
          cfg.centerX + 9.8,
          8.6 + storyLift,
          cfg.centerZ + 12.2 + storyLift * 0.45,
        );
        cameraLerpTargetRef.current.look.set(cfg.centerX, 1.1 + storyLift * 0.75, cfg.centerZ - 0.4);
      }
      cameraLerpTargetRef.current.active = true;
    }
  }, [focusTrigger, activePlotFocus]);

  useEffect(() => {
    if (prevScreenRef.current === 'title' && screenState === 'playing') {
      if (activePlotFocus === 'all') {
        cameraLerpTargetRef.current.pos.set(0, 26.5, 46.0);
        cameraLerpTargetRef.current.look.set(0, 1.5, -6.0);
      } else {
        const cfg = PLOT_CONFIGS[activePlotFocus];
        cameraLerpTargetRef.current.pos.set(cfg.centerX + 9.8, 8.6, cfg.centerZ + 12.2);
        cameraLerpTargetRef.current.look.set(cfg.centerX, 1.1, cfg.centerZ - 0.4);
      }
      cameraLerpTargetRef.current.active = true;
    }
    prevScreenRef.current = screenState;
  }, [screenState, activePlotFocus]);

  // Ref for syncing built meshes and ghost hover whenever state changes
  const syncSceneRef = useRef<(() => void) | null>(null);
  const refreshHoverRef = useRef<(() => void) | null>(null);
  const spawnBurstRef = useRef<((x: number, y: number, z: number, colorHex: number, count: number) => void) | null>(null);
  const traumaRef = useRef(0);
  const prevCelebrationRef = useRef(celebrationTrigger);

  useEffect(() => {
    if (celebrationTrigger !== prevCelebrationRef.current) {
      prevCelebrationRef.current = celebrationTrigger;
      const list = gameRef.current.sandboxPlacements;
      if (list.length > 0) {
        const step = Math.max(1, Math.floor(list.length / 4));
        for (let i = 0; i < list.length && i < step * 4; i += step) {
          const p = list[i];
          spawnBurstRef.current?.(p.worldX, p.worldY + 1.2, p.worldZ, 0xfbbf24, 12);
        }
      }
    }
  }, [celebrationTrigger]);

  useEffect(() => {
    syncSceneRef.current?.();
    refreshHoverRef.current?.();
  }, [
    gameState.sandboxPlacements,
    gameState.currentPhase,
    gameState.selectedTool,
    gameState.selectedStyle,
    gameState.rotationSteps,
    gameState.activeStory,
    movingPlacementId,
    cutawayAbove,
    stressOverlay,
    dragBuildEnabled,
    activeBlueprint,
    colorblindGhosts,
    screenState,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'house-canvas');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcde1ee);
    scene.fog = new THREE.FogExp2(0xd2e3f0, 0.0046);

    // Physical atmospheric Sky dome
    const sky = new Sky();
    sky.scale.setScalar(340);
    scene.add(sky);
    const skyUniforms = sky.material.uniforms;
    skyUniforms['turbidity'].value = 4.5;
    skyUniforms['rayleigh'].value = 1.65;
    skyUniforms['mieCoefficient'].value = 0.005;
    skyUniforms['mieDirectionalG'].value = 0.82;
    const sunVec = new THREE.Vector3();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(fovRef.current || 45, width / height, 0.1, 360);
    const postFx = createPostFxController(
      renderer,
      scene,
      camera,
      isSoftwareGl,
      qualityRef.current,
      () => callbacksRef.current.onAutoDowngradeQuality?.(),
    );
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5;
    controls.maxDistance = 108;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    if (screenRef.current === 'playing') {
      const focusLot = plotFocusRef.current;
      const storyLift = Math.max(0, ((gameRef.current.activeStory ?? 1) - 1) * 1.4);
      if (focusLot === 'all') {
        camera.position.set(0, 26.5 + storyLift * 0.5, 46.0);
        controls.target.set(0, 1.5 + storyLift * 0.45, -6.0);
      } else {
        const cfg = PLOT_CONFIGS[focusLot];
        camera.position.set(cfg.centerX + 9.8, 8.6 + storyLift, cfg.centerZ + 12.2 + storyLift * 0.45);
        controls.target.set(cfg.centerX, 1.1 + storyLift * 0.75, cfg.centerZ - 0.4);
      }
    } else {
      camera.position.set(16.5, 11.5, 19.5);
      controls.target.set(0, 1.2, -5.0);
    }
    controls.update();

    controls.addEventListener('start', () => {
      cameraLerpTargetRef.current.active = false;
    });

    // Warm/cool 3-point outdoor daylight rig + 6 district warmth lights
    const hemiLight = new THREE.HemisphereLight(0xcbe4f7, 0x5c5141, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.25);
    sunLight.position.set(28, 42, 26);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 128;
    sunLight.shadow.camera.left = -46;
    sunLight.shadow.camera.right = 46;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xa9c9e8, 0.52);
    rimLight.position.set(-28, 18, -26);
    scene.add(rimLight);

    const districtLights = Object.values(PLOT_CONFIGS).map((cfg) => {
      const pt = new THREE.PointLight(0xffca80, 0, 20, 1.5);
      pt.position.set(cfg.centerX, 2.7, cfg.centerZ);
      scene.add(pt);
      return { light: pt, cfg };
    });

    function updatePlotInteriorLights(preset: LightingPreset, placements: SandboxPlacement[]) {
      for (const { light, cfg } of districtLights) {
        let hasRoofOrCivic = false;
        let hasBuilt = false;
        for (const p of placements) {
          if (p.gx < cfg.minGx || p.gx > cfg.maxGx || p.gz < cfg.minGz || p.gz > cfg.maxGz) continue;
          hasBuilt = true;
          if (
            p.partType === 'roof_shingles' ||
            p.partType === 'metal_roof' ||
            p.partType === 'skylight_roof' ||
            p.partType === 'porch_roof' ||
            p.partType === 'bakery_cafe' ||
            p.partType === 'corner_general_store' ||
            p.partType === 'village_windmill' ||
            p.partType === 'transit_bike_shelter' ||
            p.partType === 'glass_greenhouse' ||
            p.partType === 'outdoor_bbq_grill' ||
            p.partType === 'clock_tower' ||
            p.partType === 'village_gazebo' ||
            p.partType === 'village_lamp_bench'
          ) {
            hasRoofOrCivic = true;
            break;
          }
        }
        light.intensity =
          preset === 'evening'
            ? hasBuilt || cfg.id === 'town_square' || cfg.id === 'center'
              ? 7.2
              : 3.0
            : hasRoofOrCivic
              ? preset === 'golden'
                ? 4.6
                : 1.4
              : 0;
      }
    }

    // Procedural + Photorealistic PBR textures & materials
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const mats: MaterialLibrary = createMaterialLibrary(textures, isSoftwareGl);

    // Environment root group so all static stage geometries are cleanly disposed on unmount
    const environmentGroup = new THREE.Group();
    scene.add(environmentGroup);

    // Wide village valley meadow + rolling countryside hills
    const meadowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.grassColor,
      roughness: 0.94,
      metalness: 0.0,
    });
    const meadow = new THREE.Mesh(new THREE.CircleGeometry(115, 56), meadowMat);
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.y = -0.03;
    meadow.receiveShadow = true;
    environmentGroup.add(meadow);

    const hillsGeo = new THREE.RingGeometry(105, 225, 64, 8);
    hillsGeo.rotateX(-Math.PI / 2);
    const hillPos = hillsGeo.attributes.position;
    for (let i = 0; i < hillPos.count; i++) {
      const hx = hillPos.getX(i);
      const hz = hillPos.getZ(i);
      const r = Math.hypot(hx, hz);
      const blend = Math.max(0, Math.min(1, (r - 105) / 80));
      const hy =
        blend *
        (4.2 + Math.sin(hx * 0.045) * 2.8 + Math.cos(hz * 0.04) * 2.4);
      hillPos.setY(i, hy - 0.03);
    }
    hillsGeo.computeVertexNormals();
    const hillsMat = new THREE.MeshStandardMaterial({
      color: 0x4c683a,
      roughness: 0.96,
      metalness: 0.0,
    });
    const distantHills = new THREE.Mesh(hillsGeo, hillsMat);
    environmentGroup.add(distantHills);

    const gravelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gravelColor,
      roughness: 0.95,
      metalness: 0.0,
    });
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x474e56,
      roughness: 0.92,
      metalness: 0.04,
    });
    const roadStripeMat = new THREE.MeshBasicMaterial({ color: 0xe2d6b5 });

    // Village Boulevard Network: High Street (Z=11.4), North Lane (Z=-6.6), & Cross Avenues (X=-8, X=+8)
    const highStreet = new THREE.Mesh(new THREE.BoxGeometry(78, 0.03, 4.2), roadMat);
    highStreet.position.set(0, -0.018, 11.4);
    highStreet.receiveShadow = true;
    environmentGroup.add(highStreet);

    const northLane = new THREE.Mesh(new THREE.BoxGeometry(78, 0.03, 3.6), roadMat);
    northLane.position.set(0, -0.018, -6.6);
    northLane.receiveShadow = true;
    environmentGroup.add(northLane);

    for (const ax of [-8.0, 8.0]) {
      const avenue = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.028, 36.4), roadMat);
      avenue.position.set(ax, -0.019, -6.6);
      avenue.receiveShadow = true;
      environmentGroup.add(avenue);
    }

    const roadDashGeo = new THREE.BoxGeometry(2.0, 0.01, 0.14);
    const roadDashMatrices: THREE.Matrix4[] = [];
    for (let dx = -34; dx <= 34; dx += 4.2) {
      _mat4.makeTranslation(dx, 0.002, 11.4);
      roadDashMatrices.push(_mat4.clone());
      if (Math.abs(dx - -8) > 1.5 && Math.abs(dx - 8) > 1.5) {
        _mat4.makeScale(0.9, 1, 0.86);
        _mat4.setPosition(dx, 0.002, -6.6);
        roadDashMatrices.push(_mat4.clone());
      }
    }
    const roadDashInstanced = new THREE.InstancedMesh(
      roadDashGeo,
      roadStripeMat,
      Math.max(1, roadDashMatrices.length),
    );
    for (let i = 0; i < roadDashMatrices.length; i++) {
      roadDashInstanced.setMatrixAt(i, roadDashMatrices[i]);
    }
    roadDashInstanced.instanceMatrix.needsUpdate = true;
    environmentGroup.add(roadDashInstanced);

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    // 6 Graded Village District Pads (3 South Residential + 3 North Civic/Market/Manor)
    for (const plotCfg of Object.values(PLOT_CONFIGS)) {
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(12.8, 0.04, 12.8),
        plotCfg.id === 'town_square' ? mats.concrete : gravelMat,
      );
      pad.position.set(plotCfg.centerX, -0.01, plotCfg.centerZ);
      pad.receiveShadow = true;
      environmentGroup.add(pad);

      if (plotCfg.offsetGz === 0) {
        const driveway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 4.4), gravelMat);
        driveway.position.set(plotCfg.centerX - 3.2, -0.014, 8.2);
        driveway.receiveShadow = true;
        environmentGroup.add(driveway);
      } else {
        const walkway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 3.4), gravelMat);
        walkway.position.set(plotCfg.centerX, -0.014, -9.2);
        walkway.receiveShadow = true;
        environmentGroup.add(walkway);
      }

      const lotShadow = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 13.0), contactShadowMat);
      lotShadow.rotation.x = -Math.PI / 2;
      lotShadow.position.set(plotCfg.centerX, 0.015, plotCfg.centerZ);
      environmentGroup.add(lotShadow);
    }

    // Build razor-sharp 2x2m architectural drafting grid spanning X = -35..+37, Z = -26..+16
    function createNeighborhoodGrid(
      minorHex: number,
      majorHex: number,
      opacity: number,
    ): THREE.Group {
      const g = new THREE.Group();
      const minorPts: number[] = [];
      const majorPts: number[] = [];
      const minX = -35;
      const maxX = 37;
      const minZ = -26;
      const maxZ = 16;
      const majorXs = new Set([-23, -11, -7, 5, 9, 21]);
      const majorZs = new Set([-24, -12, -6, 6]);

      for (let x = minX; x <= maxX; x += 2) {
        const target = majorXs.has(x) ? majorPts : minorPts;
        target.push(x, 0, minZ, x, 0, maxZ);
      }
      for (let z = minZ; z <= maxZ; z += 2) {
        const target = majorZs.has(z) ? majorPts : minorPts;
        target.push(minX, 0, z, maxX, 0, z);
      }

      const minorGeo = new THREE.BufferGeometry();
      minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorPts, 3));
      const minorMat = new THREE.LineBasicMaterial({
        color: minorHex,
        transparent: true,
        opacity,
      });
      g.add(new THREE.LineSegments(minorGeo, minorMat));

      const majorGeo = new THREE.BufferGeometry();
      majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorPts, 3));
      const majorMat = new THREE.LineBasicMaterial({
        color: majorHex,
        transparent: true,
        opacity: Math.min(0.85, opacity * 1.9),
      });
      g.add(new THREE.LineSegments(majorGeo, majorMat));
      return g;
    }

    const groundGrid = createNeighborhoodGrid(0x94a3b8, 0x475569, 0.2);
    groundGrid.position.y = 0.018;
    environmentGroup.add(groundGrid);

    const upperStoryGrid = createNeighborhoodGrid(0x38bdf8, 0xd4a36a, 0.34);
    upperStoryGrid.position.y = 2.62;
    upperStoryGrid.visible = false;
    scene.add(upperStoryGrid);

    // Static village staging props, forest grove, perimeter fence & streetlamps
    const jobsiteProps = buildJobsiteProps(mats);
    environmentGroup.add(jobsiteProps);

    // Express Delivery glowing crate & hitboxes for clickable Supply Truck and strolling citizens
    const actorHitMeshes: THREE.Mesh[] = [];
    const hitInvisibleMat = new THREE.MeshBasicMaterial({ visible: false });
    const expressCrateMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.25,
    });
    const expressCrateGeo = new THREE.BoxGeometry(1.18, 0.72, 1.18);
    const expressCrate = new THREE.Mesh(expressCrateGeo, expressCrateMat);
    expressCrate.position.set(0, 1.76, -0.45);
    expressCrate.visible = expressTruckReadyRef.current;

    const supplyTruckRef = jobsiteProps.userData.supplyTruck as THREE.Group | undefined;
    const truckHitGeo = new THREE.BoxGeometry(2.6, 2.3, 6.2);
    if (supplyTruckRef) {
      supplyTruckRef.add(expressCrate);
      const truckHitMesh = new THREE.Mesh(truckHitGeo, hitInvisibleMat);
      truckHitMesh.position.set(0, 1.15, 0.2);
      truckHitMesh.userData = { actorKind: 'truck', actorIndex: 0 };
      supplyTruckRef.add(truckHitMesh);
      actorHitMeshes.push(truckHitMesh);
    }

    // Autonomous A* villager citizen pool (up to 24 agents) + Fire Hazard clickable beacon
    const citizenHitGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.7, 8);
    const ambientWalkers = Array.from({ length: MAX_VILLAGE_AGENTS }, (_, idx) => {
      const mesh = buildAmbientCitizen(mats, idx);
      const hitMesh = new THREE.Mesh(citizenHitGeo, hitInvisibleMat);
      hitMesh.position.y = 0.85;
      hitMesh.userData = { actorKind: 'citizen', actorIndex: idx };
      mesh.add(hitMesh);
      actorHitMeshes.push(hitMesh);
      mesh.visible = false;
      environmentGroup.add(mesh);
      return { mesh };
    });
    let agentPool: AgentState[] = createAgentPool(6, [], gameRef.current.simSeed);
    let cachedWalkGraph: WalkableGraph = buildWalkableGraph([]);
    let moodSyncTimerSec = 0;
    let lastReportedMoodDelta = 0;

    const fireBeaconGroup = new THREE.Group();
    const fireCoreGeo = new THREE.ConeGeometry(0.55, 1.45, 7);
    const fireCoreMat = new THREE.MeshStandardMaterial({
      color: 0xff5a1f,
      emissive: 0xff3b00,
      emissiveIntensity: 1.8,
      roughness: 0.35,
    });
    const fireCoreMesh = new THREE.Mesh(fireCoreGeo, fireCoreMat);
    fireCoreMesh.position.y = 0.7;
    const fireHitGeo = new THREE.SphereGeometry(1.15, 8, 8);
    const fireHitMesh = new THREE.Mesh(fireHitGeo, hitInvisibleMat);
    fireHitMesh.position.y = 0.7;
    fireHitMesh.userData = { actorKind: 'fire', actorIndex: 0 };
    fireBeaconGroup.add(fireCoreMesh, fireHitMesh);
    fireBeaconGroup.visible = false;
    actorHitMeshes.push(fireHitMesh);
    environmentGroup.add(fireBeaconGroup);

    // Containers for built parts, colliders, room tints, stress overlay, batch ghosts & ghost preview
    const builtGroup = new THREE.Group();
    const colliderGroup = new THREE.Group();
    const roomTintGroup = new THREE.Group();
    const stressOverlayGroup = new THREE.Group();
    const charredOverlayGroup = new THREE.Group();
    const cascadeHighlightGroup = new THREE.Group();
    const batchGhostGroup = new THREE.Group();
    const ghostGroup = new THREE.Group();
    scene.add(
      builtGroup,
      colliderGroup,
      roomTintGroup,
      stressOverlayGroup,
      charredOverlayGroup,
      cascadeHighlightGroup,
      batchGhostGroup,
      ghostGroup,
    );

    const roomCeilingGeo = new THREE.PlaneGeometry(1.94, 1.94);
    roomCeilingGeo.rotateX(Math.PI / 2);
    const roomCeilingMat = new THREE.MeshBasicMaterial({
      color: 0xffe4b5,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const overlayUnitBoxGeo = new THREE.BoxGeometry(1.94, 0.2, 1.94);
    const stressGreenMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const stressAmberMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const stressRedMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const batchTileGeo = new THREE.BoxGeometry(1.9, 0.14, 1.9);
    const batchValidMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const batchInvalidMat = new THREE.MeshBasicMaterial({
      color: 0xf87171,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });

    const auraRingGeo = new THREE.RingGeometry(0.955, 1.0, 48);
    auraRingGeo.rotateX(-Math.PI / 2);
    const auraRingMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraRingMesh = new THREE.Mesh(auraRingGeo, auraRingMat);
    auraRingMesh.visible = false;
    scene.add(auraRingMesh);

    const builtMeshes = new Map<string, THREE.Group>();
    const instancedParts = new InstancedPartManager(mats);
    builtGroup.add(instancedParts.root);
    let bvhPickTarget: BvhPickTarget | null = null;
    let roomCeilingInstanced: THREE.InstancedMesh | null = null;
    const interiorLodEntries: Array<{ mesh: THREE.Group; x: number; y: number; z: number }> = [];
    const animatedAnimalGroups = new Set<THREE.Group>();
    const animatedEntries: AnimatedPartEntry[] = [];
    const raycastColliders: THREE.Mesh[] = [];

    // Pre-allocated zero-GC particle pool (InstancedMesh)
    const PARTICLE_COUNT = 96;
    const particleGeo = new THREE.BoxGeometry(0.085, 0.085, 0.085);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0.05,
    });
    const particleInstanced = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT);
    particleInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    particleInstanced.frustumCulled = false;
    scene.add(particleInstanced);

    const particles: ParticleState[] = Array.from({ length: PARTICLE_COUNT }, () => ({
      active: false,
      x: 0,
      y: -10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.6,
    }));
    let particleCursor = 0;

    // Initialize offscreen matrices
    _scale.set(0, 0, 0);
    _mat4.compose(_vec3A.set(0, -20, 0), _quat, _scale);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleInstanced.setMatrixAt(i, _mat4);
      particleInstanced.setColorAt(i, _color.setHex(0xd4a36a));
    }
    particleInstanced.instanceMatrix.needsUpdate = true;
    if (particleInstanced.instanceColor) particleInstanced.instanceColor.needsUpdate = true;

    // Pre-allocated zero-GC weather particle pool (rain streaks & winter snow)
    const WEATHER_COUNT = isSoftwareGl ? 0 : 400;
    const weatherGeo = new THREE.BoxGeometry(0.035, 0.42, 0.035);
    const weatherMat = new THREE.MeshBasicMaterial({
      color: 0xbfe3ff,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const weatherInstanced =
      WEATHER_COUNT > 0 ? new THREE.InstancedMesh(weatherGeo, weatherMat, WEATHER_COUNT) : null;
    if (weatherInstanced) {
      weatherInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      weatherInstanced.frustumCulled = false;
      weatherInstanced.visible = false;
      scene.add(weatherInstanced);
    }
    const weatherDrops = Array.from({ length: WEATHER_COUNT }, (_, idx) => ({
      x: ((idx * 37) % 56) - 28,
      y: ((idx * 53) % 22) + 1,
      z: ((idx * 71) % 44) - 24,
      speed: 14 + (idx % 7) * 1.4,
      drift: ((idx % 11) - 5) * 0.14,
    }));

    spawnBurstRef.current = (x: number, y: number, z: number, colorHex: number, count: number) => {
      _color.setHex(colorHex);
      for (let i = 0; i < count; i++) {
        const idx = particleCursor;
        particleCursor = (particleCursor + 1) % PARTICLE_COUNT;
        const p = particles[idx];
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 2.8;
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 0.6;
        p.y = y + 0.15 + Math.random() * 0.4;
        p.z = z + (Math.random() - 0.5) * 0.6;
        p.vx = Math.cos(angle) * speed;
        p.vy = 2.0 + Math.random() * 3.0;
        p.vz = Math.sin(angle) * speed;
        p.life = 0;
        p.maxLife = 0.42 + Math.random() * 0.35;
        particleInstanced.setColorAt(idx, _color);
      }
      if (particleInstanced.instanceColor) {
        particleInstanced.instanceColor.needsUpdate = true;
      }
    };

    const colliderGeoCache = new Map<string, THREE.BoxGeometry>();

    function clearGroup(g: THREE.Group, disposeNonCached = true) {
      while (g.children.length > 0) {
        const child = g.children[0];
        g.remove(child);
        if (disposeNonCached) {
          disposeGroupResources(child, false);
        }
      }
    }

    function getSlotDimensions(partType: PartType): [number, number, number, number] {
      switch (partType) {
        case 'foundation_slab':
        case 'porch_footing':
          return [1.96, 0.26, 1.96, 0.13];
        case 'garage_slab':
          return [1.98, 0.3, 1.98, 0.15];
        case 'balcony_deck':
          return [1.96, 1.22, 1.96, 0.61];
        case 'stud_wall':
        case 'window_frame':
        case 'door_frame':
        case 'interior_wall':
        case 'arch_opening':
        case 'wall_cladding':
        case 'window_unit':
        case 'door_unit':
        case 'garage_door':
          return [1.96, 2.52, 0.28, 1.26];
        case 'garden_fence':
          return [1.96, 1.56, 0.22, 0.78];
        case 'roof_truss':
          return [0.35, 1.85, 6.1, 0.92];
        case 'porch_frame':
          return [4.1, 2.55, 0.45, 1.28];
        case 'roof_shingles':
        case 'metal_roof':
        case 'skylight_roof':
          return [2.02, 0.85, 3.3, 0.1];
        case 'porch_roof':
          return [4.25, 0.45, 2.2, 0.1];
        case 'hardwood_floor':
        case 'porch_deck':
          return [1.94, 0.12, 1.94, 0.04];
        case 'stone_chimney':
          return [1.15, 5.2, 1.15, 2.6];
        case 'hvac_utility':
          return [1.1, 1.5, 1.1, 0.75];
        case 'front_walkway':
          return [3.6, 0.6, 3.0, 0.3];
        case 'pergola_patio':
          return [1.98, 2.6, 1.98, 1.3];
        case 'outdoor_bbq_grill':
          return [1.88, 1.45, 1.84, 0.72];
        case 'sofa_set':
          return [1.65, 0.85, 1.55, 0.42];
        case 'dining_set':
          return [1.35, 0.95, 1.5, 0.48];
        case 'bed_set':
          return [1.75, 1.05, 1.75, 0.52];
        case 'kitchen_counter':
          return [1.75, 1.1, 1.65, 0.55];
        case 'desk_set':
          return [1.7, 1.55, 1.25, 0.78];
        case 'staircase_unit':
          return [1.05, 2.55, 1.75, 1.28];
        case 'fireplace_hearth':
          return [1.58, 1.98, 0.86, 0.99];
        case 'bathroom_vanity':
          return [1.76, 1.85, 1.5, 0.92];
        case 'grand_piano':
          return [1.74, 1.35, 1.74, 0.68];
        case 'library_reading_nook':
          return [1.66, 1.92, 1.56, 0.96];
        case 'tv_entertainment':
          return [1.65, 1.4, 1.1, 0.7];
        case 'refrigerator_unit':
          return [1.05, 1.92, 0.9, 0.96];
        case 'washer_dryer':
          return [1.65, 1.4, 0.9, 0.7];
        case 'gaming_pc_setup':
          return [1.65, 1.35, 1.35, 0.68];
        case 'espresso_microwave':
          return [1.6, 1.35, 0.75, 0.68];
        case 'home_server_solar':
          return [1.65, 1.75, 0.8, 0.88];
        case 'home_theater_projector':
          return [1.74, 1.75, 1.48, 0.88];
        case 'ev_wall_charger':
          return [1.42, 1.54, 1.15, 0.77];
        case 'vinyl_hifi_console':
          return [1.82, 1.05, 0.9, 0.52];
        case 'home_gym_rack':
          return [1.76, 1.45, 1.66, 0.72];
        case 'potted_fiddle_fig':
          return [0.9, 1.7, 0.9, 0.85];
        case 'monstera_planter':
          return [1.15, 1.0, 0.9, 0.5];
        case 'olive_tree_pot':
          return [1.0, 1.8, 1.0, 0.9];
        case 'flower_garden_bed':
          return [1.75, 0.55, 1.25, 0.28];
        case 'japanese_maple':
          return [1.85, 2.55, 1.75, 1.28];
        case 'cypress_hedge':
          return [1.85, 1.15, 0.78, 0.58];
        case 'bamboo_planter':
          return [1.5, 1.95, 0.58, 0.98];
        case 'koi_water_garden':
          return [1.84, 0.78, 1.84, 0.39];
        case 'glass_greenhouse':
          return [1.9, 2.48, 1.9, 1.24];
        case 'heritage_oak_swing':
          return [1.85, 2.85, 1.75, 1.42];
        case 'golden_retriever':
          return [1.45, 0.95, 1.28, 0.48];
        case 'tabby_cat_tree':
          return [0.95, 1.48, 0.95, 0.74];
        case 'aquarium_fish_tank':
          return [1.52, 1.45, 0.64, 0.72];
        case 'backyard_chicken_coop':
          return [1.85, 1.32, 1.32, 0.66];
        case 'songbird_bath_feeder':
          return [1.62, 1.48, 1.62, 0.74];
        case 'cottontail_bunny_hutch':
          return [1.42, 1.05, 1.32, 0.52];
        case 'beehive_apiary':
          return [1.68, 0.95, 1.38, 0.48];
        case 'cobble_street':
          return [1.98, 0.14, 1.98, 0.07];
        case 'village_lamp_bench':
          return [1.85, 3.05, 1.3, 1.52];
        case 'plaza_fountain':
          return [1.92, 1.88, 1.92, 0.94];
        case 'market_stall':
          return [1.88, 2.28, 1.52, 1.14];
        case 'bakery_cafe':
          return [1.96, 3.25, 1.96, 1.62];
        case 'clock_tower':
          return [1.96, 6.98, 1.96, 3.49];
        case 'village_gazebo':
          return [2.05, 3.25, 2.05, 1.62];
        case 'craft_barn':
          return [1.94, 2.82, 1.96, 1.41];
        case 'timber_bridge':
          return [1.96, 0.85, 1.92, 0.42];
        case 'village_folk':
          return [1.55, 1.55, 1.25, 0.78];
        case 'corner_general_store':
          return [1.96, 3.25, 1.96, 1.62];
        case 'village_windmill':
          return [1.96, 5.45, 1.96, 2.72];
        case 'village_playground':
          return [1.94, 2.15, 1.88, 1.08];
        case 'transit_bike_shelter':
          return [1.94, 2.35, 1.68, 1.18];
      }
    }

    // Track current ghost cache + smooth interpolation targets
    let activeGhostKey = '';
    let activeGhostValid = true;
    const ghostTargetPos = new THREE.Vector3();
    const ghostCurrentPos = new THREE.Vector3();
    let ghostTargetRotY = 0;
    let ghostCurrentRotY = 0;
    let ghostSnapInitialized = false;
    const knownRoomIds = new Set<string>();
    let knownRoomsInitialized = false;
    const titleShowcase = createTitleShowcasePlacements();

    function syncGhostPalette() {
      const cb = colorblindGhostsRef.current;
      mats.ghostValid.color.setHex(cb ? 0x38bdf8 : 0x34d399);
      mats.ghostInvalid.color.setHex(cb ? 0xf97316 : 0xf87171);
      batchValidMat.color.setHex(cb ? 0x38bdf8 : 0x34d399);
      batchInvalidMat.color.setHex(cb ? 0xf97316 : 0xf87171);
    }

    function updateGhostPreview(
      partType: PartType | null,
      worldX: number,
      worldY: number,
      worldZ: number,
      rotY: number,
      valid: boolean,
      variant?: 'solid' | 'window' | 'door',
      style?: ConstructionGameState['selectedStyle'],
    ) {
      syncGhostPalette();
      if (!partType || screenRef.current !== 'playing') {
        ghostGroup.visible = false;
        ghostSnapInitialized = false;
        return;
      }
      const key = `${partType}_${variant ?? 'solid'}_${style ?? 'linen'}_${valid ? '1' : '0'}_${
        colorblindGhostsRef.current ? 'cb' : 'std'
      }`;
      if (key !== activeGhostKey || activeGhostValid !== valid) {
        clearGroup(ghostGroup);
        const previewMesh = buildConstructionPartMesh(partType, mats, variant, style);
        const ghostMat = valid ? mats.ghostValid : mats.ghostInvalid;
        previewMesh.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            (obj as THREE.Mesh).material = ghostMat;
            obj.castShadow = false;
            obj.receiveShadow = false;
          }
        });
        ghostGroup.add(previewMesh);
        activeGhostKey = key;
        activeGhostValid = valid;
      }
      ghostTargetPos.set(worldX, worldY, worldZ);
      ghostTargetRotY = rotY;
      if (!ghostSnapInitialized || reducedMotionRef.current) {
        ghostCurrentPos.copy(ghostTargetPos);
        ghostCurrentRotY = ghostTargetRotY;
        ghostGroup.position.copy(ghostCurrentPos);
        ghostGroup.rotation.y = ghostCurrentRotY;
        ghostSnapInitialized = true;
      }
      ghostGroup.visible = true;
    }

    function updateBatchGhostBoxes(
      entries: Array<{ target: SandboxTarget; ok: boolean }>,
    ) {
      syncGhostPalette();
      clearGroup(batchGhostGroup, false);
      if (entries.length === 0 || screenRef.current !== 'playing') {
        batchGhostGroup.visible = false;
        return;
      }
      for (const item of entries) {
        const marker = new THREE.Mesh(
          batchTileGeo,
          item.ok ? batchValidMat : batchInvalidMat,
        );
        marker.position.set(item.target.worldX, item.target.worldY + 0.09, item.target.worldZ);
        marker.rotation.y = item.target.rotY;
        batchGhostGroup.add(marker);
      }
      batchGhostGroup.visible = true;
    }

    // Synchronize Three.js scene objects with ConstructionGameState
    function syncSceneWithState() {
      const state = gameRef.current;
      const isTitle = screenRef.current === 'title';
      const activeList = isTitle ? titleShowcase : state.sandboxPlacements;

      upperStoryGrid.position.y = getStoryBaseY(state.activeStory) + 0.02;
      upperStoryGrid.visible = state.activeStory > 1 && screenRef.current === 'playing';

      updatePlotInteriorLights(lightingRef.current, activeList);

      clearGroup(colliderGroup, false);
      if (bvhPickTarget) {
        bvhPickTarget.dispose();
        bvhPickTarget = null;
      }
      clearGroup(roomTintGroup, false);
      if (roomCeilingInstanced) {
        roomCeilingInstanced.dispose();
        roomCeilingInstanced = null;
      }
      clearGroup(stressOverlayGroup, false);
      clearGroup(charredOverlayGroup, false);
      raycastColliders.length = 0;
      interiorLodEntries.length = 0;
      cachedWalkGraph = buildWalkableGraph(activeList);

      const activeMap = new Map(activeList.map((p) => [p.id, p]));
      for (const [id, mesh] of builtMeshes.entries()) {
        const current = activeMap.get(id);
        if (!current || isInstancedPartType(current.partType)) {
          builtGroup.remove(mesh);
          disposeGroupResources(mesh, false);
          builtMeshes.delete(id);
          animatedAnimalGroups.delete(mesh);
        }
      }
      const movingId = !isTitle && state.selectedTool === 'move' ? movingPlacementIdRef.current : null;
      const needsPickColliders =
        !isTitle && (state.selectedTool === 'demolish' || (state.selectedTool === 'move' && !movingId));

      const instEvents = instancedParts.sync(activeList, {
        isTitle,
        cutawayAbove: cutawayAboveRef.current,
        activeStory: state.activeStory,
        movingId,
        reducedMotion: reducedMotionRef.current,
      });
      for (const p of instEvents.newlyAnimated) {
        const def = PART_DEFINITIONS[p.partType];
        spawnBurstRef.current?.(
          p.worldX,
          p.worldY + 0.25,
          p.worldZ,
          getPartAccentColorHex(p.partType),
          def.weight === 'heavy' ? 14 : 9,
        );
        traumaRef.current = Math.min(
          0.35,
          traumaRef.current + (def.weight === 'heavy' ? 0.16 : 0.06),
        );
      }
      for (const p of instEvents.movedAnimated) {
        const def = PART_DEFINITIONS[p.partType];
        spawnBurstRef.current?.(
          p.worldX,
          p.worldY + 0.25,
          p.worldZ,
          getPartAccentColorHex(p.partType),
          def.weight === 'heavy' ? 12 : 8,
        );
      }

      const bvhItems: Array<{
        id: string;
        w: number;
        h: number;
        d: number;
        x: number;
        y: number;
        z: number;
        rotY: number;
      }> = [];

      for (const p of activeList) {
        const hiddenByCutaway =
          !isTitle && cutawayAboveRef.current && p.story > state.activeStory;
        const hiddenWhileMoving = Boolean(movingId && p.id === movingId);

        if (needsPickColliders && !hiddenByCutaway) {
          const [w, h, d, yOff] = getSlotDimensions(p.partType);
          bvhItems.push({
            id: p.id,
            w,
            h,
            d,
            x: p.worldX,
            y: p.worldY + yOff,
            z: p.worldZ,
            rotY: p.rotY,
          });
        }

        if (isInstancedPartType(p.partType)) {
          continue;
        }

        const decorations = computeDecorations(p, activeList);
        const decKey = serializeDecorationsKey(decorations);
        const meshKey = `${p.partType}_${p.variant ?? ''}_${p.style ?? ''}_${decKey}`;
        let mesh = builtMeshes.get(p.id);
        let replacedInPlace = false;
        if (mesh && mesh.userData.meshKey !== meshKey) {
          builtGroup.remove(mesh);
          disposeGroupResources(mesh, false);
          builtMeshes.delete(p.id);
          animatedAnimalGroups.delete(mesh);
          mesh = undefined;
          replacedInPlace = true;
        }
        if (!mesh) {
          mesh = buildConstructionPartMesh(p.partType, mats, p.variant, p.style, decorations);
          mesh.userData.meshKey = meshKey;
          mesh.userData.lastX = p.worldX;
          mesh.userData.lastY = p.worldY;
          mesh.userData.lastZ = p.worldZ;
          mesh.userData.lastRotY = p.rotY;
          const dropOffset = isTitle || replacedInPlace || reducedMotionRef.current ? 0 : 0.75;
          mesh.position.set(p.worldX, p.worldY + dropOffset, p.worldZ);
          mesh.rotation.y = p.rotY;
          builtGroup.add(mesh);
          builtMeshes.set(p.id, mesh);
          if (mesh.userData.animalAnim) {
            animatedAnimalGroups.add(mesh);
          }
          if (!isTitle && !replacedInPlace && !reducedMotionRef.current && activeList.length <= 24) {
            animatedEntries.push({
              group: mesh,
              targetY: p.worldY,
              velocityY: -2.2,
              squash: 0,
              settled: false,
            });
            const def = PART_DEFINITIONS[p.partType];
            spawnBurstRef.current?.(
              p.worldX,
              p.worldY + 0.25,
              p.worldZ,
              parseInt(def.accentColor.replace('#', ''), 16),
              def.weight === 'heavy' ? 14 : 9,
            );
            traumaRef.current = Math.min(
              0.35,
              traumaRef.current + (def.weight === 'heavy' ? 0.16 : 0.06),
            );
          } else {
            mesh.position.set(p.worldX, p.worldY, p.worldZ);
          }
        } else if (
          mesh.userData.lastX !== p.worldX ||
          mesh.userData.lastY !== p.worldY ||
          mesh.userData.lastZ !== p.worldZ ||
          mesh.userData.lastRotY !== p.rotY
        ) {
          mesh.userData.lastX = p.worldX;
          mesh.userData.lastY = p.worldY;
          mesh.userData.lastZ = p.worldZ;
          mesh.userData.lastRotY = p.rotY;
          mesh.rotation.y = p.rotY;
          if (!isTitle && !reducedMotionRef.current) {
            mesh.position.set(p.worldX, p.worldY + 0.55, p.worldZ);
            animatedEntries.push({
              group: mesh,
              targetY: p.worldY,
              velocityY: -2.0,
              squash: 0,
              settled: false,
            });
            const def = PART_DEFINITIONS[p.partType];
            spawnBurstRef.current?.(
              p.worldX,
              p.worldY + 0.25,
              p.worldZ,
              parseInt(def.accentColor.replace('#', ''), 16),
              def.weight === 'heavy' ? 12 : 8,
            );
          } else {
            mesh.position.set(p.worldX, p.worldY, p.worldZ);
          }
        }

        const baseVisible = !hiddenByCutaway && !hiddenWhileMoving;
        mesh.visible = baseVisible;
        if (
          baseVisible &&
          (isInteriorPart(p.partType) ||
            isIndoorPlantPart(p.partType) ||
            isIndoorAnimalPart(p.partType))
        ) {
          interiorLodEntries.push({ mesh, x: p.worldX, y: p.worldY, z: p.worldZ });
        }
      }

      if (needsPickColliders && bvhItems.length > 0) {
        bvhPickTarget = buildBvhPickTarget(bvhItems, hitInvisibleMat);
        if (bvhPickTarget) {
          colliderGroup.add(bvhPickTarget.mesh);
          raycastColliders.push(bvhPickTarget.mesh);
        }
      }

      // Room enclosure detection + single-draw-call instanced interior ceiling glow
      const rooms = detectEnclosedRooms(activeList);
      const roomCeilingMatrices: THREE.Matrix4[] = [];
      for (const room of rooms) {
        const showCeiling =
          isTitle || !cutawayAboveRef.current || room.story <= state.activeStory;
        if (showCeiling) {
          for (const bay of room.bays) {
            _mat4.makeTranslation((bay.gx - 1.5) * 2, room.centerWorld.y - 0.04, (bay.gz - 1) * 2);
            roomCeilingMatrices.push(_mat4.clone());
          }
        }
      }
      if (roomCeilingMatrices.length > 0) {
        roomCeilingInstanced = new THREE.InstancedMesh(
          roomCeilingGeo,
          roomCeilingMat,
          roomCeilingMatrices.length,
        );
        for (let i = 0; i < roomCeilingMatrices.length; i++) {
          roomCeilingInstanced.setMatrixAt(i, roomCeilingMatrices[i]);
        }
        roomCeilingInstanced.instanceMatrix.needsUpdate = true;
        roomCeilingInstanced.frustumCulled = false;
        roomTintGroup.add(roomCeilingInstanced);
      }
      if (!isTitle) {
        const currentIds = new Set(rooms.map((r) => r.roomId));
        if (knownRoomsInitialized && activeList.length > 0) {
          for (const room of rooms) {
            if (!knownRoomIds.has(room.roomId)) {
              spawnBurstRef.current?.(
                room.centerWorld.x,
                room.centerWorld.y,
                room.centerWorld.z,
                0xfbbf24,
                14,
              );
              callbacksRef.current.onRoomEnclosed?.(room);
            }
          }
        }
        knownRoomIds.clear();
        for (const id of currentIds) knownRoomIds.add(id);
        knownRoomsInitialized = true;
      }

      // Structural stress & support overlay [B]
      if (!isTitle && stressOverlayRef.current && activeList.length > 0) {
        const supportGraph = computeSupportGraph(activeList);
        for (const p of activeList) {
          if (cutawayAboveRef.current && p.story > state.activeStory) continue;
          const node = supportGraph.get(p.id);
          const mat =
            !node || !node.supported || node.stress >= 0.85
              ? stressRedMat
              : node.stress >= 0.4
                ? stressAmberMat
                : stressGreenMat;
          const box = new THREE.Mesh(overlayUnitBoxGeo, mat);
          box.position.set(p.worldX, p.worldY + 0.15, p.worldZ);
          box.rotation.y = p.rotY;
          stressOverlayGroup.add(box);
        }
      }
      // Charred timber visual overlay when fire damaged a structure
      const charredSet = new Set(charredIdsRef.current);
      if (!isTitle && charredSet.size > 0) {
        for (const p of activeList) {
          if (!charredSet.has(p.id)) continue;
          const soot = new THREE.Mesh(overlayUnitBoxGeo, stressRedMat);
          soot.position.set(p.worldX, p.worldY + 0.45, p.worldZ);
          soot.rotation.y = p.rotY;
          charredOverlayGroup.add(soot);
        }
      }
    }

    syncSceneRef.current = syncSceneWithState;
    syncSceneWithState();

    // Pointer hover & click tracking (distinguishing camera drag vs placement click vs Shift+drag fill)
    let hasPointer = false;
    let pointerDownPos = { x: 0, y: 0 };
    let isDraggingLook = false;
    let isDragBuilding = false;
    let dragStartCell: { gx: number; gz: number } | null = null;
    let dragPendingEntries: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }> = [];
    let walkYaw = 0;
    let walkPitch = -0.04;
    let prevWalkMode = false;
    let lastHoverTarget: {
      kind: 'sandbox' | 'demolish_sandbox' | 'pick_move' | 'place_move' | 'actor' | 'blueprint';
      placementId?: string;
      sandboxTarget?: SandboxTarget;
      actorKind?: 'truck' | 'citizen' | 'fire';
      actorIndex?: number;
      actorThought?: string;
      worldPos?: { x: number; y: number; z: number };
      blueprintEntries?: Array<{ partType: PartType; target: SandboxTarget; style?: ExteriorStyleId }>;
    } | null = null;
    let lastHoverTime = 0;
    let lastPointerClientX = 0;
    let lastPointerClientY = 0;
    let lastPointerType = 'mouse';
    let touchLongPressTimer = 0;
    let touchLongPressTriggered = false;

    function cancelTouchLongPress() {
      if (touchLongPressTimer) {
        window.clearTimeout(touchLongPressTimer);
        touchLongPressTimer = 0;
      }
    }

    function setCursorChip(text: string | null, tone: 'error' | 'warn' = 'error') {
      const chip = cursorChipRef.current;
      if (!chip) return;
      if (!text || lastPointerType === 'touch' || walkModeRef.current || screenRef.current !== 'playing') {
        chip.style.display = 'none';
        return;
      }
      chip.textContent = text;
      chip.style.display = 'block';
      chip.style.borderColor =
        tone === 'warn' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(248, 113, 113, 0.55)';
      chip.style.color = tone === 'warn' ? '#fde68a' : '#fecaca';
      const maxX = Math.max(8, window.innerWidth - 260);
      const maxY = Math.max(8, window.innerHeight - 48);
      const tx = Math.min(maxX, Math.max(8, lastPointerClientX + 14));
      const ty = Math.min(maxY, Math.max(8, lastPointerClientY + 18));
      chip.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }

    function updatePointerNDC(e: PointerEvent) {
      lastPointerClientX = e.clientX;
      lastPointerClientY = e.clientY;
      lastPointerType = e.pointerType || 'mouse';
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      hasPointer = true;
    }

    function evaluateHover(e?: PointerEvent) {
      if (screenRef.current !== 'playing') {
        ghostGroup.visible = false;
        auraRingMesh.visible = false;
        clearGroup(cascadeHighlightGroup, false);
        clearGroup(batchGhostGroup, false);
        setCursorChip(null);
        callbacksRef.current.onHoverChange(null);
        return;
      }

      if (e) {
        updatePointerNDC(e);
      } else if (!hasPointer) {
        return;
      }
      _raycaster.setFromCamera(_pointer, camera);

      const state = gameRef.current;
      clearGroup(cascadeHighlightGroup, false);

      if (!isDragBuilding) {
        clearGroup(batchGhostGroup, false);
      }

      if (activeBlueprintRef.current) {
        const bp = activeBlueprintRef.current;
        const story = state.activeStory ?? 1;
        _activeStoryPlane.constant = -getStoryBaseY(story);
        if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
          const anchorGx = Math.round(_vec3A.x / 2 + 1.5);
          const anchorGz = Math.round(_vec3A.z / 2 + 1);
          const entries = resolveSchematicEntries(bp, anchorGx, anchorGz, story, state.sandboxPlacements);
          const previewBoxes = entries.map((entry) => {
            const ok = canPlaceSandboxPart(state, entry.partType, entry.target.gx, entry.target.gz, {
              story: entry.target.story,
              edgeKey: entry.target.edgeKey,
            }).ok;
            return { target: entry.target, ok };
          });
          ghostGroup.visible = false;
          auraRingMesh.visible = false;
          updateBatchGhostBoxes(previewBoxes);
          lastHoverTarget = { kind: 'blueprint', blueprintEntries: entries };
          const validCount = previewBoxes.filter((b) => b.ok).length;
          callbacksRef.current.onHoverChange({
            gx: anchorGx,
            gz: anchorGz,
            label: `Stamp ${bp.name} (${validCount}/${entries.length} valid) · Click to place · [Esc] Cancel`,
            valid: validCount > 0,
          });
          setCursorChip(validCount === 0 ? 'No valid tiles here' : null);
          renderer.domElement.style.cursor = validCount > 0 ? 'pointer' : 'not-allowed';
        }
        return;
      }

      if (isDragBuilding && dragStartCell && state.selectedTool !== 'demolish' && state.selectedTool !== 'move') {
        const story = state.activeStory ?? 1;
        _activeStoryPlane.constant = -getStoryBaseY(story);
        if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
          const partType = state.selectedTool as PartType;
          const endTarget = resolveSandboxPlacementTarget(
            _vec3A.x,
            _vec3A.z,
            partType,
            state.rotationSteps,
            story,
            state.sandboxPlacements,
          );
          const targets = computeDragTargets(
            dragStartCell.gx,
            dragStartCell.gz,
            endTarget.gx,
            endTarget.gz,
            partType,
            state.rotationSteps,
            story,
            state.sandboxPlacements,
            Boolean(e?.altKey),
          );
          dragPendingEntries = targets.map((t) => ({ partType, target: t, style: state.selectedStyle }));
          const previewBoxes = targets.map((t) => ({
            target: t,
            ok: canPlaceSandboxPart(state, partType, t.gx, t.gz, {
              story: t.story,
              edgeKey: t.edgeKey,
            }).ok,
          }));
          ghostGroup.visible = false;
          auraRingMesh.visible = false;
          updateBatchGhostBoxes(previewBoxes);
          const validCount = previewBoxes.filter((b) => b.ok).length;
          const totalCost = validCount * PART_DEFINITIONS[partType].cost;
          callbacksRef.current.onHoverChange({
            gx: endTarget.gx,
            gz: endTarget.gz,
            label: `Drag Fill ${PART_DEFINITIONS[partType].name}: ${validCount} tiles (-$${totalCost.toLocaleString()})`,
            valid: validCount > 0,
          });
          renderer.domElement.style.cursor = validCount > 0 ? 'crosshair' : 'not-allowed';
        }
        return;
      }

      if (state.selectedTool !== 'demolish' && !movingPlacementIdRef.current) {
        const actorHits = _raycaster.intersectObjects(actorHitMeshes, false);
        for (const hit of actorHits) {
          const ud = hit.object.userData as {
            actorKind?: 'truck' | 'citizen' | 'fire';
            actorIndex?: number;
          };
          if (ud.actorKind === 'truck' && expressTruckReadyRef.current && supplyTruckRef) {
            lastHoverTarget = {
              kind: 'actor',
              actorKind: 'truck',
              actorIndex: 0,
              worldPos: {
                x: supplyTruckRef.position.x,
                y: 2.45,
                z: supplyTruckRef.position.z,
              },
            };
            ghostGroup.visible = false;
            auraRingMesh.visible = false;
            renderer.domElement.style.cursor = 'pointer';
            callbacksRef.current.onHoverChange({
              label: 'Express Supply Crate Ready — Click Truck to Claim Bonus!',
              valid: true,
            });
            return;
          }
          if (ud.actorKind === 'fire' && fireBeaconGroup.visible && fireHazardRef.current) {
            lastHoverTarget = {
              kind: 'actor',
              actorKind: 'fire',
              actorIndex: 0,
              worldPos: {
                x: fireBeaconGroup.position.x,
                y: fireBeaconGroup.position.y + 0.9,
                z: fireBeaconGroup.position.z,
              },
            };
            ghostGroup.visible = false;
            auraRingMesh.visible = false;
            renderer.domElement.style.cursor = 'pointer';
            callbacksRef.current.onHoverChange({
              label: `Fire on ${fireHazardRef.current.partName} — Click ${fireHazardRef.current.clicksRemaining}x to Extinguish!`,
              valid: true,
            });
            return;
          }
          if (ud.actorKind === 'citizen' && typeof ud.actorIndex === 'number') {
            const walker = ambientWalkers[ud.actorIndex];
            const agent = agentPool[ud.actorIndex];
            if (walker && walker.mesh.visible) {
              lastHoverTarget = {
                kind: 'actor',
                actorKind: 'citizen',
                actorIndex: ud.actorIndex,
                actorThought: agent?.thought,
                worldPos: {
                  x: walker.mesh.position.x,
                  y: 1.85,
                  z: walker.mesh.position.z,
                },
              };
              ghostGroup.visible = false;
              auraRingMesh.visible = false;
              renderer.domElement.style.cursor = 'pointer';
              callbacksRef.current.onHoverChange({
                label: agent
                  ? `${agent.name} (${agent.targetLabel}) — Click to talk!`
                  : 'Villager — Click to hear what they think of town!',
                valid: true,
              });
              return;
            }
          }
        }
      }

      if (state.selectedTool === 'demolish') {
        auraRingMesh.visible = false;
        const hits = _raycaster.intersectObjects(raycastColliders, false);
        if (hits.length > 0) {
          const pid =
            resolveBvhHitPlacementId(hits[0]) ??
            (hits[0].object.userData.placementId as string);
          const found = state.sandboxPlacements.find((p: SandboxPlacement) => p.id === pid);
          if (found) {
            const def = PART_DEFINITIONS[found.partType];
            const cascade = collectDemolishCascade(state.sandboxPlacements, pid);
            const depCount = Math.max(0, cascade.removedPlacements.length - 1);
            for (const dep of cascade.removedPlacements) {
              if (dep.id === pid) continue;
              const marker = new THREE.Mesh(overlayUnitBoxGeo, stressAmberMat);
              marker.position.set(dep.worldX, dep.worldY + 0.16, dep.worldZ);
              marker.rotation.y = dep.rotY;
              cascadeHighlightGroup.add(marker);
            }
            lastHoverTarget = { kind: 'demolish_sandbox', placementId: pid };
            updateGhostPreview(
              found.partType,
              found.worldX,
              found.worldY,
              found.worldZ,
              found.rotY,
              false,
              found.variant,
              found.style,
            );
            const demolishChipText =
              depCount > 0
                ? `+$${cascade.totalRefund.toLocaleString()} (+${depCount} dep)`
                : `+$${def.refund.toLocaleString()} refund`;
            setCursorChip(demolishChipText, depCount > 0 ? 'warn' : 'error');
            callbacksRef.current.onHoverChange({
              label:
                depCount > 0
                  ? `Remove ${def.name} (${found.story}F) + ${depCount} dependent · +$${cascade.totalRefund.toLocaleString()}`
                  : `Remove ${def.name} (${found.story}F) · +$${def.refund.toLocaleString()}`,
              valid: true,
            });
            renderer.domElement.style.cursor = 'pointer';
            return;
          }
        }
        lastHoverTarget = null;
        ghostGroup.visible = false;
        setCursorChip(null);
        renderer.domElement.style.cursor = 'grab';
        callbacksRef.current.onHoverChange(null);
        return;
      }

      if (state.selectedTool === 'move') {
        const movingId = movingPlacementIdRef.current;
        if (!movingId) {
          auraRingMesh.visible = false;
          const hits = _raycaster.intersectObjects(raycastColliders, false);
          if (hits.length > 0) {
            const pid =
              resolveBvhHitPlacementId(hits[0]) ??
              (hits[0].object.userData.placementId as string);
            const found = state.sandboxPlacements.find((p: SandboxPlacement) => p.id === pid);
            if (found) {
              const def = PART_DEFINITIONS[found.partType];
              lastHoverTarget = { kind: 'pick_move', placementId: pid };
              updateGhostPreview(
                found.partType,
                found.worldX,
                found.worldY,
                found.worldZ,
                found.rotY,
                true,
                found.variant,
                found.style,
              );
              callbacksRef.current.onHoverChange({
                label: `Move ${def.name} (${found.story}F) — Click to pick up`,
                valid: true,
              });
              renderer.domElement.style.cursor = 'grab';
              return;
            }
          }
          lastHoverTarget = null;
          ghostGroup.visible = false;
          renderer.domElement.style.cursor = 'default';
          callbacksRef.current.onHoverChange({
            label: 'Move Mode — Click any built object to pick up and relocate',
            valid: true,
          });
          return;
        }

        const movingItem = state.sandboxPlacements.find((p: SandboxPlacement) => p.id === movingId);
        if (!movingItem) {
          lastHoverTarget = null;
          ghostGroup.visible = false;
          callbacksRef.current.onHoverChange(null);
          return;
        }

        const story = state.activeStory ?? movingItem.story ?? 1;
        _activeStoryPlane.constant = -getStoryBaseY(story);
        if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
          const withoutMoving = state.sandboxPlacements.filter((p) => p.id !== movingId);
          const target = resolveSandboxPlacementTarget(
            _vec3A.x,
            _vec3A.z,
            movingItem.partType,
            state.rotationSteps,
            story,
            withoutMoving,
          );
          const check = canPlaceSandboxPart(state, movingItem.partType, target.gx, target.gz, {
            story: target.story,
            edgeKey: target.edgeKey,
            ignorePlacementId: movingId,
          });
          const hoveredPlot = getPlotIdForCoord(target.gx, target.gz);
          const lockedReason =
            hoveredPlot && !isPlotUnlockedForMode(hoveredPlot, rankLevelRef.current, gameModeRef.current)
              ? `Reach ${getPlotRequiredRankTitle(hoveredPlot)} rank to unlock ${PLOT_CONFIGS[hoveredPlot].label}`
              : undefined;
          const effectiveOk = check.ok && !lockedReason;
          const effectiveReason = lockedReason || check.reason;

          lastHoverTarget = { kind: 'place_move', placementId: movingId, sandboxTarget: target };
          updateGhostPreview(
            movingItem.partType,
            target.worldX,
            target.worldY,
            target.worldZ,
            target.rotY,
            effectiveOk,
            target.variant ?? movingItem.variant,
            movingItem.style ?? state.selectedStyle,
          );
          const def = PART_DEFINITIONS[movingItem.partType];
          const synergy = evaluatePlacementSynergy(
            withoutMoving,
            movingItem.partType,
            target.gx,
            target.gz,
          );
          if (synergy.auraRadiusTiles > 0 && effectiveOk) {
            auraRingMesh.position.set(target.worldX, target.worldY + 0.045, target.worldZ);
            auraRingMesh.scale.setScalar(synergy.auraRadiusTiles * 2);
            auraRingMat.color.setHex(synergy.auraColorHex);
            auraRingMesh.visible = true;
          } else {
            auraRingMesh.visible = false;
          }
          const locLabel = target.edgeKey
            ? `${story}F Edge ${target.edgeKey.slice(2)}`
            : `${story}F Bay (${target.gx}, ${target.gz})`;
          const synLabel = synergy.summary ? ` · ${synergy.summary}` : '';
          setCursorChip(!effectiveOk && effectiveReason ? effectiveReason : null);
          callbacksRef.current.onHoverChange({
            gx: target.gx,
            gz: target.gz,
            label: `Move ${def.name} · ${locLabel}${synLabel} (R Rotate · Esc Cancel)`,
            valid: effectiveOk,
            reason: effectiveReason,
          });
          renderer.domElement.style.cursor = effectiveOk ? 'pointer' : 'not-allowed';
        }
        return;
      }

      const story = state.activeStory ?? 1;
      _activeStoryPlane.constant = -getStoryBaseY(story);
      if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
        const partType = state.selectedTool as PartType;
        const target = resolveSandboxPlacementTarget(
          _vec3A.x,
          _vec3A.z,
          partType,
          state.rotationSteps,
          story,
          state.sandboxPlacements,
        );
        const check = canPlaceSandboxPart(state, partType, target.gx, target.gz, {
          story: target.story,
          edgeKey: target.edgeKey,
        });
        const hoveredPlot = getPlotIdForCoord(target.gx, target.gz);
        const lockedReason =
          hoveredPlot && !isPlotUnlockedForMode(hoveredPlot, rankLevelRef.current, gameModeRef.current)
            ? `Reach ${getPlotRequiredRankTitle(hoveredPlot)} rank to unlock ${PLOT_CONFIGS[hoveredPlot].label}`
            : undefined;
        const effectiveOk = check.ok && !lockedReason;
        const effectiveReason = lockedReason || check.reason;

        lastHoverTarget = { kind: 'sandbox', sandboxTarget: target };
        updateGhostPreview(
          partType,
          target.worldX,
          target.worldY,
          target.worldZ,
          target.rotY,
          effectiveOk,
          target.variant,
          state.selectedStyle,
        );
        const synergy = evaluatePlacementSynergy(
          state.sandboxPlacements,
          partType,
          target.gx,
          target.gz,
        );
        if (synergy.auraRadiusTiles > 0 && effectiveOk) {
          auraRingMesh.position.set(target.worldX, target.worldY + 0.045, target.worldZ);
          auraRingMesh.scale.setScalar(synergy.auraRadiusTiles * 2);
          auraRingMat.color.setHex(synergy.auraColorHex);
          auraRingMesh.visible = true;
        } else {
          auraRingMesh.visible = false;
        }
        const locLabel = target.edgeKey
          ? `${story}F Edge ${target.edgeKey.slice(2)}`
          : `${story}F Bay (${target.gx}, ${target.gz})`;
        const synLabel = synergy.summary ? ` · ${synergy.summary}` : '';
        setCursorChip(!effectiveOk && effectiveReason ? effectiveReason : null);
        callbacksRef.current.onHoverChange({
          gx: target.gx,
          gz: target.gz,
          label: `${PART_DEFINITIONS[partType].name} · ${locLabel}${synLabel}`,
          valid: effectiveOk,
          reason: effectiveReason,
        });
        renderer.domElement.style.cursor = effectiveOk ? 'pointer' : 'not-allowed';
      }
    }

    refreshHoverRef.current = () => {
      if (hasPointer) {
        evaluateHover();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 10) {
        cancelTouchLongPress();
      }
      if (walkModeRef.current && isDraggingLook && screenRef.current === 'playing') {
        walkYaw -= e.movementX * 0.004;
        walkPitch = THREE.MathUtils.clamp(walkPitch - e.movementY * 0.003, -0.65, 0.65);
        return;
      }
      const now = performance.now();
      if (now - lastHoverTime < 35) return;
      lastHoverTime = now;
      evaluateHover(e);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      cancelTouchLongPress();
      touchLongPressTriggered = false;
      if (walkModeRef.current && e.button === 0) {
        isDraggingLook = true;
        return;
      }
      if (e.pointerType === 'touch' && screenRef.current === 'playing' && !walkModeRef.current) {
        updatePointerNDC(e);
        touchLongPressTimer = window.setTimeout(() => {
          touchLongPressTimer = 0;
          const stNow = gameRef.current;
          if (screenRef.current !== 'playing' || stNow.sandboxPlacements.length === 0) return;
          _raycaster.setFromCamera(_pointer, camera);
          let found: SandboxPlacement | undefined;
          if (raycastColliders.length > 0) {
            const hits = _raycaster.intersectObjects(raycastColliders, false);
            if (hits.length > 0) {
              const pid =
                resolveBvhHitPlacementId(hits[0]) ??
                (hits[0].object.userData.placementId as string);
              found = stNow.sandboxPlacements.find((p) => p.id === pid);
            }
          }
          if (!found) {
            const story = stNow.activeStory ?? 1;
            _activeStoryPlane.constant = -getStoryBaseY(story);
            if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
              const gx = Math.round(_vec3A.x / 2 + 1.5);
              const gz = Math.round(_vec3A.z / 2 + 1);
              const candidates = stNow.sandboxPlacements.filter(
                (p) => p.gx === gx && p.gz === gz && (!cutawayAboveRef.current || p.story <= story),
              );
              found =
                candidates.find((p) => p.story === story && !p.edgeKey && PART_DEFINITIONS[p.partType].phase >= 5) ??
                candidates.find((p) => p.story === story) ??
                candidates[candidates.length - 1];
            }
          }
          if (found) {
            touchLongPressTriggered = true;
            const targetFound = found;
            const def = PART_DEFINITIONS[targetFound.partType];
            const cascade = collectDemolishCascade(stNow.sandboxPlacements, targetFound.id);
            const depCount = Math.max(0, cascade.removedPlacements.length - 1);
            updateGhostPreview(
              targetFound.partType,
              targetFound.worldX,
              targetFound.worldY,
              targetFound.worldZ,
              targetFound.rotY,
              false,
              targetFound.variant,
              targetFound.style,
            );
            if (touchActionRef) {
              touchActionRef.current = {
                confirm: () => {
                  callbacksRef.current.onAttemptDemolishSandbox(targetFound.id);
                  callbacksRef.current.onTouchPreviewChange?.(null);
                  ghostGroup.visible = false;
                },
                cancel: () => {
                  ghostGroup.visible = false;
                  callbacksRef.current.onTouchPreviewChange?.(null);
                },
              };
            }
            callbacksRef.current.onTouchPreviewChange?.({
              label:
                depCount > 0
                  ? `${def.name} +${depCount} dep (+$${cascade.totalRefund.toLocaleString()})`
                  : `${def.name} (+$${def.refund.toLocaleString()})`,
              valid: true,
              actionKind: 'demolish',
            });
          }
        }, 520);
      }
      const st = gameRef.current;
      const canDragFill =
        screenRef.current === 'playing' &&
        e.button === 0 &&
        !activeBlueprintRef.current &&
        st.selectedTool !== 'demolish' &&
        st.selectedTool !== 'move' &&
        (e.shiftKey || dragBuildEnabledRef.current);
      if (canDragFill) {
        updatePointerNDC(e);
        _raycaster.setFromCamera(_pointer, camera);
        const story = st.activeStory ?? 1;
        _activeStoryPlane.constant = -getStoryBaseY(story);
        if (_raycaster.ray.intersectPlane(_activeStoryPlane, _vec3A)) {
          const startTarget = resolveSandboxPlacementTarget(
            _vec3A.x,
            _vec3A.z,
            st.selectedTool as PartType,
            st.rotationSteps,
            story,
            st.sandboxPlacements,
          );
          dragStartCell = { gx: startTarget.gx, gz: startTarget.gz };
          isDragBuilding = true;
          dragPendingEntries = [];
          controls.enabled = false;
          evaluateHover(e);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      cancelTouchLongPress();
      isDraggingLook = false;
      if (touchLongPressTriggered) {
        touchLongPressTriggered = false;
        return;
      }
      if (isDragBuilding) {
        isDragBuilding = false;
        controls.enabled = screenRef.current === 'playing' && !walkModeRef.current;
        evaluateHover(e);
        const entries = dragPendingEntries;
        dragStartCell = null;
        dragPendingEntries = [];
        clearGroup(batchGhostGroup, false);
        if (entries.length > 0) {
          callbacksRef.current.onAttemptBatchPlace?.(entries, 'Drag Fill');
        }
        return;
      }
      if (e.button !== 0 || screenRef.current !== 'playing') return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      const maxTapDist = e.pointerType === 'touch' ? 10 : 6;
      if (dist > maxTapDist) return; // User orbited camera

      evaluateHover(e);
      if (!lastHoverTarget) return;

      if (e.pointerType === 'touch' && lastHoverTarget.kind !== 'actor') {
        const actionKind: TouchPreviewState['actionKind'] =
          lastHoverTarget.kind === 'demolish_sandbox'
            ? 'demolish'
            : lastHoverTarget.kind === 'pick_move' || lastHoverTarget.kind === 'place_move'
              ? 'move'
              : 'place';
        const label =
          lastHoverTarget.sandboxTarget
            ? PART_DEFINITIONS[gameRef.current.selectedTool as PartType]?.name ?? 'Selected Part'
            : actionKind === 'demolish'
              ? 'Demolish Target'
              : actionKind === 'move'
                ? 'Move Target'
                : 'Blueprint Stamp';
        if (touchActionRef) {
          const capturedTarget = lastHoverTarget;
          touchActionRef.current = {
            confirm: () => {
              commitHoverTarget(capturedTarget);
              callbacksRef.current.onTouchPreviewChange?.(null);
            },
            cancel: () => {
              onPointerLeave();
              callbacksRef.current.onTouchPreviewChange?.(null);
            },
          };
        }
        callbacksRef.current.onTouchPreviewChange?.({
          label,
          valid: true,
          actionKind,
        });
        return;
      }

      commitHoverTarget(lastHoverTarget);
    };

    function commitHoverTarget(targetObj: NonNullable<typeof lastHoverTarget>) {
      if (targetObj.kind === 'blueprint' && targetObj.blueprintEntries) {
        const bpName = activeBlueprintRef.current?.name ?? 'Schematic';
        callbacksRef.current.onAttemptBatchPlace?.(targetObj.blueprintEntries, bpName);
        callbacksRef.current.onClearActiveBlueprint?.();
        clearGroup(batchGhostGroup, false);
      } else if (targetObj.kind === 'actor' && targetObj.actorKind && targetObj.worldPos) {
        spawnBurstRef.current?.(
          targetObj.worldPos.x,
          targetObj.worldPos.y,
          targetObj.worldPos.z,
          targetObj.actorKind === 'truck' ? 0xfbbf24 : 0x38bdf8,
          targetObj.actorKind === 'truck' ? 14 : 8,
        );
        callbacksRef.current.onInteractActor(
          targetObj.actorKind,
          targetObj.actorIndex ?? 0,
          targetObj.worldPos,
          targetObj.actorThought,
        );
      } else if (targetObj.kind === 'sandbox' && targetObj.sandboxTarget) {
        callbacksRef.current.onAttemptPlaceSandbox(targetObj.sandboxTarget);
      } else if (targetObj.kind === 'demolish_sandbox' && targetObj.placementId) {
        callbacksRef.current.onAttemptDemolishSandbox(targetObj.placementId);
      } else if (targetObj.kind === 'pick_move' && targetObj.placementId) {
        callbacksRef.current.onSelectMoveTarget(targetObj.placementId);
      } else if (
        targetObj.kind === 'place_move' &&
        targetObj.placementId &&
        targetObj.sandboxTarget
      ) {
        callbacksRef.current.onAttemptCompleteMove(
          targetObj.placementId,
          targetObj.sandboxTarget,
        );
      }
    }

    const onPointerLeave = () => {
      cancelTouchLongPress();
      hasPointer = false;
      isDragBuilding = false;
      dragStartCell = null;
      dragPendingEntries = [];
      lastHoverTarget = null;
      ghostGroup.visible = false;
      ghostSnapInitialized = false;
      auraRingMesh.visible = false;
      setCursorChip(null);
      clearGroup(cascadeHighlightGroup, false);
      clearGroup(batchGhostGroup, false);
      callbacksRef.current.onHoverChange(null);
      callbacksRef.current.onTouchPreviewChange?.(null);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', cancelTouchLongPress);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // Keyboard held keys for smooth WASD camera panning across lot
    const keysHeld = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        keysHeld.clear();
        return;
      }
      if (e.code === 'Backquote') {
        e.preventDefault();
        devPerfVisibleRef.current = !devPerfVisibleRef.current;
        if (perfOverlayRef.current) {
          perfOverlayRef.current.style.display = devPerfVisibleRef.current ? 'block' : 'none';
        }
        return;
      }
      keysHeld.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
    };
    const clearKeys = () => keysHeld.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);

    // Main loop state (declared early so WebGL context handlers can pause/resume safely)
    let lastTimeMs = performance.now();
    let frameId = 0;
    let disposed = false;
    let contextLost = false;
    let titleOrbitAngle = 0.72;
    let simElapsedSec = 0;
    let activeLightPreset: LightingPreset = lightingRef.current;
    let fpsAccumulatorSec = 0;
    let fpsFrameCount = 0;
    let lastDisplayedFps = 60;

    // WebGL context loss & restoration recovery
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const onContextRestored = () => {
      if (disposed) return;
      contextLost = false;
      if (callbacksRef.current.onFatalRenderError) {
        callbacksRef.current.onFatalRenderError();
      } else {
        lastTimeMs = performance.now();
        tick();
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for clean full-viewport adaptation
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      postFx.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    let lastAppliedFov = fovRef.current;
    let lastAppliedQuality = qualityRef.current;
    let lastAppliedSeasonId = '';
    let lastHandledPhotoNonce = photoCaptureNonceRef.current;
    let lastHandledGamepadNonce = gamepadActionNonceRef.current;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function applyLightingPreset(preset: LightingPreset) {
      if (preset === 'evening') {
        const phi = THREE.MathUtils.degToRad(90 - 4);
        const theta = THREE.MathUtils.degToRad(116);
        sunVec.setFromSphericalCoords(1, phi, theta);
        skyUniforms['sunPosition'].value.copy(sunVec);
        skyUniforms['turbidity'].value = 2.6;
        skyUniforms['rayleigh'].value = 3.1;
        (scene.fog as THREE.FogExp2).color.setHex(0x2f4159);
        sunLight.color.setHex(0x9ac0ee);
        sunLight.intensity = 1.25;
        sunLight.position.copy(sunVec).multiplyScalar(28);
        rimLight.intensity = 0.68;
        hemiLight.color.setHex(0x7c9dc9);
        hemiLight.groundColor.setHex(0x303338);
        hemiLight.intensity = 0.85;
        renderer.toneMappingExposure = 1.02;
      } else if (preset === 'golden') {
        const phi = THREE.MathUtils.degToRad(90 - 11);
        const theta = THREE.MathUtils.degToRad(128);
        sunVec.setFromSphericalCoords(1, phi, theta);
        skyUniforms['sunPosition'].value.copy(sunVec);
        skyUniforms['turbidity'].value = 7.5;
        skyUniforms['rayleigh'].value = 2.6;
        (scene.fog as THREE.FogExp2).color.setHex(0xe5c6ac);
        sunLight.color.setHex(0xffc682);
        sunLight.intensity = 2.45;
        sunLight.position.copy(sunVec).multiplyScalar(28);
        rimLight.intensity = 0.56;
        hemiLight.color.setHex(0xf3cfb4);
        hemiLight.groundColor.setHex(0x493e34);
        hemiLight.intensity = 0.78;
        renderer.toneMappingExposure = 1.04;
      } else {
        const phi = THREE.MathUtils.degToRad(90 - 40);
        const theta = THREE.MathUtils.degToRad(142);
        sunVec.setFromSphericalCoords(1, phi, theta);
        skyUniforms['sunPosition'].value.copy(sunVec);
        skyUniforms['turbidity'].value = 4.2;
        skyUniforms['rayleigh'].value = 1.55;
        (scene.fog as THREE.FogExp2).color.setHex(0xcfe1ef);
        sunLight.color.setHex(0xfff2dc);
        sunLight.intensity = 2.25;
        sunLight.position.copy(sunVec).multiplyScalar(28);
        rimLight.intensity = 0.52;
        hemiLight.color.setHex(0xcbe4f7);
        hemiLight.groundColor.setHex(0x5c5141);
        hemiLight.intensity = 0.85;
        renderer.toneMappingExposure = 1.0;
      }
      const activeList =
        screenRef.current === 'title' ? titleShowcase : gameRef.current.sandboxPlacements;
      updatePlotInteriorLights(preset, activeList);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (disposed || contextLost || gl.isContextLost()) return;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || contextLost || gl.isContextLost()) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed || contextLost || renderer.getContext().isContextLost()) return;
      const nowMs = performance.now();
      const rawDt = (nowMs - lastTimeMs) / 1000;
      lastTimeMs = nowMs;
      const dt = Math.min(rawDt, 0.05);
      const activeSimSpeed = screenRef.current === 'playing' ? simSpeedRef.current : 1;
      const simDt = dt * activeSimSpeed;
      simElapsedSec += simDt;

      if (lightingRef.current !== activeLightPreset) {
        activeLightPreset = lightingRef.current;
        applyLightingPreset(activeLightPreset);
      }
      if (fovRef.current !== lastAppliedFov) {
        lastAppliedFov = fovRef.current;
        camera.fov = THREE.MathUtils.clamp(lastAppliedFov, 25, 95);
        camera.updateProjectionMatrix();
      }
      if (qualityRef.current !== lastAppliedQuality) {
        lastAppliedQuality = qualityRef.current;
        postFx.setQuality(lastAppliedQuality);
      }
      const activeSeason = seasonPaletteRef.current;
      if (activeSeason && activeSeason.id !== lastAppliedSeasonId) {
        lastAppliedSeasonId = activeSeason.id;
        hillsMat.color.setHex(activeSeason.hillsHex);
        const meadowTint =
          activeSeason.id === 'winter'
            ? 0xe8f2fb
            : activeSeason.id === 'autumn'
              ? 0xe0b978
              : activeSeason.id === 'summer'
                ? 0xf4f9e8
                : 0xffffff;
        meadowMat.color.setHex(meadowTint);
      }
      const modeScreen = screenRef.current;
      const isStormActive = modeScreen === 'playing' && stormRemainingRef.current > 0;
      roadMat.roughness = isStormActive ? 0.24 : 0.92;
      roadMat.metalness = isStormActive ? 0.14 : 0.04;

      if (modeScreen === 'title') {
        controls.enabled = false;
        titleOrbitAngle += dt * 0.12;
        const radius = 36.5;
        camera.position.set(
          Math.cos(titleOrbitAngle) * radius,
          14.5 + Math.sin(titleOrbitAngle * 0.6) * 2.0,
          -5.5 + Math.sin(titleOrbitAngle) * radius * 0.74,
        );
        camera.lookAt(0, 2.0, -5.5);
      } else {
        const isWalk = walkModeRef.current && modeScreen === 'playing';
        if (isWalk !== prevWalkMode) {
          prevWalkMode = isWalk;
          if (isWalk) {
            cameraLerpTargetRef.current.active = false;
            const focusLot = plotFocusRef.current === 'all' ? 'town_square' : plotFocusRef.current;
            const cfg = PLOT_CONFIGS[focusLot];
            const floorBaseY = getStoryBaseY(gameRef.current.activeStory ?? 1);
            camera.position.set(cfg.centerX - 0.9, floorBaseY + 1.72, cfg.centerZ + 7.2);
            walkYaw = 0;
            walkPitch = -0.02;
          } else {
            const focusLot = plotFocusRef.current;
            if (focusLot === 'all') {
              cameraLerpTargetRef.current.pos.set(0, 24.5, 44.0);
              cameraLerpTargetRef.current.look.set(0, 1.4, -6.0);
            } else {
              const cfg = PLOT_CONFIGS[focusLot];
              cameraLerpTargetRef.current.pos.set(cfg.centerX + 10.2, 8.8, cfg.centerZ + 12.2);
              cameraLerpTargetRef.current.look.set(cfg.centerX, 1.1, cfg.centerZ - 0.4);
            }
            cameraLerpTargetRef.current.active = true;
          }
        }

        controls.enabled = modeScreen === 'playing' && !isWalk;

        if (modeScreen === 'playing') {
          callbacksRef.current.onSimTick(simDt);

          if (gamepadActionNonceRef.current !== lastHandledGamepadNonce) {
            lastHandledGamepadNonce = gamepadActionNonceRef.current;
            if (!hasPointer) {
              _pointer.set(0, 0);
              hasPointer = true;
            }
            evaluateHover();
            if (lastHoverTarget) {
              commitHoverTarget(lastHoverTarget);
            }
          }

          const stickX = virtualMoveStickRef?.current?.x ?? 0;
          const stickY = virtualMoveStickRef?.current?.y ?? 0;
          const lookStickX = virtualLookStickRef?.current?.x ?? 0;
          const lookStickY = virtualLookStickRef?.current?.y ?? 0;

          const panForward =
            (keysHeld.has('KeyW') || keysHeld.has('ArrowUp') ? 1 : 0) -
            (keysHeld.has('KeyS') || keysHeld.has('ArrowDown') ? 1 : 0) +
            stickY;
          const panRight =
            (keysHeld.has('KeyD') || keysHeld.has('ArrowRight') ? 1 : 0) -
            (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft') ? 1 : 0) +
            stickX;

          if (isWalk) {
            if (keysHeld.has('KeyQ')) walkYaw += dt * 1.8;
            if (keysHeld.has('KeyE')) walkYaw -= dt * 1.8;
            if (Math.abs(lookStickX) > 0.01) walkYaw -= lookStickX * dt * 2.1;
            if (Math.abs(lookStickY) > 0.01) {
              walkPitch = THREE.MathUtils.clamp(walkPitch - lookStickY * dt * 1.4, -0.65, 0.65);
            }
            const fwdX = -Math.sin(walkYaw);
            const fwdZ = -Math.cos(walkYaw);
            const rightX = Math.cos(walkYaw);
            const rightZ = -Math.sin(walkYaw);
            const walkSpeed =
              (keysHeld.has('ShiftLeft') || keysHeld.has('ShiftRight') ? 9.0 : 5.4) * dt;
            camera.position.x = THREE.MathUtils.clamp(
              camera.position.x + (fwdX * panForward + rightX * panRight) * walkSpeed,
              -36,
              38,
            );
            camera.position.z = THREE.MathUtils.clamp(
              camera.position.z + (fwdZ * panForward + rightZ * panRight) * walkSpeed,
              -28,
              18,
            );
            const walkStory = gameRef.current.activeStory ?? 1;
            const storyFloorY = getStoryBaseY(walkStory);
            const onSlab = gameRef.current.sandboxPlacements.some(
              (p) =>
                p.story === walkStory &&
                (p.partType === 'foundation_slab' ||
                  p.partType === 'porch_footing' ||
                  p.partType === 'garage_slab' ||
                  p.partType === 'balcony_deck') &&
                Math.abs(camera.position.x - p.worldX) < 1.15 &&
                Math.abs(camera.position.z - p.worldZ) < 1.15,
            );
            const onCobble =
              !onSlab &&
              walkStory === 1 &&
              gameRef.current.sandboxPlacements.some(
                (p) =>
                  p.story === 1 &&
                  p.partType === 'cobble_street' &&
                  Math.abs(camera.position.x - p.worldX) < 1.15 &&
                  Math.abs(camera.position.z - p.worldZ) < 1.15,
              );
            const targetEyeY = storyFloorY + (onSlab ? 1.94 : onCobble ? 1.78 : 1.7);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, targetEyeY, 10, dt);

            _vec3A.set(
              camera.position.x + fwdX * Math.cos(walkPitch) * 4,
              camera.position.y + Math.sin(walkPitch) * 4,
              camera.position.z + fwdZ * Math.cos(walkPitch) * 4,
            );
            camera.lookAt(_vec3A);
          } else {
            if (Math.abs(lookStickX) > 0.01) {
              _vec3A.copy(camera.position).sub(controls.target);
              _vec3A.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -lookStickX * dt * 1.8);
              camera.position.copy(controls.target).add(_vec3A);
            }
            if (Math.abs(panForward) > 0.01 || Math.abs(panRight) > 0.01) {
              cameraLerpTargetRef.current.active = false;
              camera.getWorldDirection(_vec3A);
              _vec3A.y = 0;
              _vec3A.normalize();
              _vec3B.crossVectors(_vec3A, camera.up).normalize();
              const panSpeed = 16.0 * dt;
              _vec3A.multiplyScalar(panForward * panSpeed);
              _vec3B.multiplyScalar(panRight * panSpeed);
              controls.target.add(_vec3A).add(_vec3B);
              camera.position.add(_vec3A).add(_vec3B);
              controls.target.x = THREE.MathUtils.clamp(controls.target.x, -36, 38);
              controls.target.z = THREE.MathUtils.clamp(controls.target.z, -27, 18);
            }
          }
        }

        if (!isWalk) {
          if (cameraLerpTargetRef.current.active) {
            const dampAlpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(cameraLerpTargetRef.current.pos, dampAlpha);
            controls.target.lerp(cameraLerpTargetRef.current.look, dampAlpha);
            if (
              camera.position.distanceTo(cameraLerpTargetRef.current.pos) < 0.04 &&
              controls.target.distanceTo(cameraLerpTargetRef.current.look) < 0.04
            ) {
              cameraLerpTargetRef.current.active = false;
            }
          }
          controls.update();
        }
      }

      // Smooth zero-GC ghost lerp, shortest-angle rotation tween & gentle breathing pulse
      if (ghostGroup.visible && modeScreen === 'playing') {
        if (reducedMotionRef.current) {
          ghostGroup.position.copy(ghostTargetPos);
          ghostGroup.rotation.y = ghostTargetRotY;
          ghostGroup.scale.set(1, 1, 1);
        } else {
          const alpha = 1 - Math.exp(-26 * dt);
          ghostCurrentPos.lerp(ghostTargetPos, alpha);
          let rotDelta = ((ghostTargetRotY - ghostCurrentRotY + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          if (Math.abs(rotDelta) > Math.PI) rotDelta = 0;
          ghostCurrentRotY += rotDelta * alpha;
          ghostGroup.position.copy(ghostCurrentPos);
          ghostGroup.rotation.y = ghostCurrentRotY;
          const pulse = 1 + Math.sin(simElapsedSec * 4.2) * 0.015;
          ghostGroup.scale.setScalar(pulse);
        }
      }

      // Animate newly dropped parts (spring settle + squash-and-stretch)
      instancedParts.tickAnimation(dt);
      for (let i = animatedEntries.length - 1; i >= 0; i--) {
        const entry = animatedEntries[i];
        if (entry.group.position.y > entry.targetY) {
          entry.velocityY -= 26 * dt;
          entry.group.position.y += entry.velocityY * dt;
          if (entry.group.position.y <= entry.targetY) {
            entry.group.position.y = entry.targetY;
            entry.squash = 0.14;
            entry.settled = true;
          }
        } else if (entry.settled) {
          entry.squash = THREE.MathUtils.damp(entry.squash, 0, 14, dt);
          const sy = 1 - entry.squash;
          const sxz = 1 + entry.squash * 0.45;
          entry.group.scale.set(sxz, sy, sxz);
          if (Math.abs(entry.squash) < 0.002) {
            entry.group.scale.set(1, 1, 1);
            animatedEntries.splice(i, 1);
          }
        }
      }

      // Distance LOD culling for small interior props (> 52m from camera)
      const camX = camera.position.x;
      const camY = camera.position.y;
      const camZ = camera.position.z;
      const maxInteriorLodSq = 52 * 52;
      for (let i = 0; i < interiorLodEntries.length; i++) {
        const item = interiorLodEntries[i];
        const dx = item.x - camX;
        const dy = item.y - camY;
        const dz = item.z - camZ;
        item.mesh.visible = dx * dx + dy * dy + dz * dz <= maxInteriorLodSq;
      }

      // Gentle zero-allocation procedural idle animations scaled by simSpeed
      const animTimeSec = simElapsedSec;
      const mixerDrum = jobsiteProps.userData.mixerDrumPivot as THREE.Group | undefined;
      if (mixerDrum) {
        mixerDrum.rotation.y += simDt * 0.72;
      }

      // Cruising supply truck along High Street (X = -30..+30) + Express Delivery crate bob
      const supplyTruck = jobsiteProps.userData.supplyTruck as THREE.Group | undefined;
      const supplyTruckWheels = jobsiteProps.userData.supplyTruckWheels as THREE.Group[] | undefined;
      if (supplyTruck) {
        const cycle = (animTimeSec * 0.11) % 2;
        const goingEast = cycle < 1;
        const u = goingEast ? cycle : 2 - cycle;
        const smoothU = u * u * (3 - 2 * u);
        const nextX = THREE.MathUtils.lerp(-30, 30, smoothU);
        const deltaX = nextX - supplyTruck.position.x;
        supplyTruck.position.x = nextX;
        supplyTruck.position.z = goingEast ? 12.1 : 10.7;
        supplyTruck.rotation.y = goingEast ? Math.PI / 2 : -Math.PI / 2;
        if (supplyTruckWheels) {
          const wheelSpin = Math.abs(deltaX) / 0.42;
          for (let w = 0; w < supplyTruckWheels.length; w++) {
            supplyTruckWheels[w].rotation.x += wheelSpin;
          }
        }
        expressCrate.visible = modeScreen === 'playing' && expressTruckReadyRef.current;
        if (expressCrate.visible) {
          expressCrate.position.y = 1.78 + Math.sin(animTimeSec * 4.2) * 0.08;
          expressCrate.rotation.y = animTimeSec * 1.1;
        }
      }

      // Autonomous A* villagers navigating built roads, shops, parks & homes (zero-GC)
      const activePlacements = modeScreen === 'title' ? titleShowcase : gameRef.current.sandboxPlacements;
      const visibleWalkers = modeScreen === 'title' ? 6 : ambientWalkerCountRef.current;
      agentPool = stepAgents(
        agentPool,
        activePlacements,
        visibleWalkers,
        simDt,
        gameRef.current.simSeed,
        cachedWalkGraph,
      );
      for (let i = 0; i < ambientWalkers.length; i++) {
        const { mesh } = ambientWalkers[i];
        const agent = i < agentPool.length ? agentPool[i] : undefined;
        mesh.visible = Boolean(agent && i < visibleWalkers);
        if (!mesh.visible || !agent) continue;
        const walking = agent.dwellTimer <= 0;
        const bobY = walking ? Math.abs(Math.sin(agent.stridePhase)) * 0.035 : 0;
        mesh.position.set(agent.x, bobY, agent.z);
        mesh.rotation.y = agent.rotY;
        const legs = mesh.userData.legs as THREE.Mesh[] | undefined;
        if (legs && legs.length === 2) {
          const stride = walking ? Math.sin(agent.stridePhase) * 0.42 : 0;
          legs[0].rotation.x = stride;
          legs[1].rotation.x = -stride;
        }
      }

      if (modeScreen === 'playing') {
        moodSyncTimerSec += dt;
        if (moodSyncTimerSec >= 2.0) {
          moodSyncTimerSec = 0;
          const summary = summarizeAgentPopulation(agentPool);
          if (summary.happinessDelta !== lastReportedMoodDelta) {
            lastReportedMoodDelta = summary.happinessDelta;
            callbacksRef.current.onAgentMoodDelta?.(summary.happinessDelta);
          }
        }
      }

      // Active Fire Hazard clickable beacon
      const activeFire = modeScreen === 'playing' ? fireHazardRef.current : null;
      fireBeaconGroup.visible = Boolean(activeFire);
      if (activeFire) {
        fireBeaconGroup.position.set(activeFire.worldX, activeFire.worldY, activeFire.worldZ);
        const flicker = 0.85 + Math.sin(animTimeSec * 14) * 0.2;
        fireCoreMesh.scale.set(flicker, 0.9 + Math.cos(animTimeSec * 11) * 0.22, flicker);
        fireCoreMesh.rotation.y += dt * 4.5;
      }

      for (const g of animatedAnimalGroups) {
        if (!g.visible) continue;
        const anim = g.userData.animalAnim as
          | { kind: 'dog' | 'cat'; tailPivot?: THREE.Group; headPivot?: THREE.Group }
          | { kind: 'aquarium' | 'koi'; fish?: THREE.Group[] }
          | { kind: 'coop' | 'birdbath'; birds?: THREE.Group[] }
          | { kind: 'bunny'; bunnies?: THREE.Group[] }
          | { kind: 'fountain'; jet?: THREE.Group }
          | { kind: 'clock'; hands?: THREE.Group[] }
          | { kind: 'villagers'; people?: THREE.Group[] }
          | { kind: 'vinyl'; platter?: THREE.Group }
          | { kind: 'oak_swing'; swingPivot?: THREE.Group }
          | { kind: 'apiary'; bees?: THREE.Group[] }
          | { kind: 'windmill'; rotor?: THREE.Group }
          | { kind: 'playground'; swings?: THREE.Group[] }
          | undefined;
        if (!anim) continue;
        const phaseOffset = (g.position.x + g.position.z) * 0.45;
        if (anim.kind === 'dog') {
          if (anim.tailPivot) anim.tailPivot.rotation.z = Math.sin(animTimeSec * 8.5 + phaseOffset) * 0.46;
          if (anim.headPivot) anim.headPivot.rotation.z = Math.sin(animTimeSec * 1.4 + phaseOffset) * 0.1;
        } else if (anim.kind === 'cat') {
          if (anim.tailPivot) anim.tailPivot.rotation.z = Math.sin(animTimeSec * 2.2 + phaseOffset) * 0.32;
          if (anim.headPivot) anim.headPivot.rotation.y = Math.sin(animTimeSec * 0.9 + phaseOffset) * 0.18;
        } else if (anim.kind === 'aquarium' && anim.fish) {
          for (let f = 0; f < anim.fish.length; f++) {
            const fish = anim.fish[f];
            const dir = f === 1 ? -1 : 1;
            const swim = Math.sin(animTimeSec * (0.9 + f * 0.28) + phaseOffset + f * 2.1);
            fish.position.x = swim * 0.42 * dir;
            fish.position.y = (f === 0 ? 1.05 : f === 1 ? 1.14 : 0.94) + Math.sin(animTimeSec * 2.1 + f) * 0.03;
            fish.rotation.y = Math.cos(animTimeSec * (0.9 + f * 0.28) + phaseOffset + f * 2.1) * dir >= 0 ? 0 : Math.PI;
          }
        } else if (anim.kind === 'koi' && anim.fish) {
          for (let f = 0; f < anim.fish.length; f++) {
            anim.fish[f].rotation.y += simDt * (f % 2 === 0 ? 0.52 : -0.4);
          }
        } else if (anim.kind === 'coop' && anim.birds) {
          for (let b = 0; b < anim.birds.length; b++) {
            const peck = Math.max(0, Math.sin(animTimeSec * 2.6 + b * 1.7 + phaseOffset));
            anim.birds[b].rotation.x = peck * peck * 0.55;
          }
        } else if (anim.kind === 'birdbath' && anim.birds) {
          for (let b = 0; b < anim.birds.length; b++) {
            const hop = Math.max(0, Math.sin(animTimeSec * 3.1 + b * 2.0 + phaseOffset));
            anim.birds[b].rotation.x = -hop * 0.14;
            anim.birds[b].rotation.y += simDt * 0.25 * (b % 2 === 0 ? 1 : -1);
          }
        } else if (anim.kind === 'bunny' && anim.bunnies) {
          for (let r = 0; r < anim.bunnies.length; r++) {
            const hop = Math.max(0, Math.sin(animTimeSec * 2.4 + r * 2.4 + phaseOffset));
            anim.bunnies[r].position.y = 0.06 + hop * hop * 0.06;
          }
        } else if (anim.kind === 'fountain' && anim.jet) {
          anim.jet.scale.y = 0.88 + Math.sin(animTimeSec * 4.5 + phaseOffset) * 0.16;
          anim.jet.rotation.y += simDt * 1.4;
        } else if (anim.kind === 'clock' && anim.hands) {
          for (let h = 0; h < anim.hands.length; h++) {
            anim.hands[h].rotation.z = -animTimeSec * 0.5;
          }
        } else if (anim.kind === 'villagers' && anim.people) {
          for (let v = 0; v < anim.people.length; v++) {
            const person = anim.people[v];
            const theta = animTimeSec * 0.9 + v * Math.PI + phaseOffset;
            const px = (v === 0 ? -0.42 : 0.42) + Math.cos(theta) * 0.22;
            const pz = (v === 0 ? 0.28 : -0.22) + Math.sin(theta * 2) * 0.18;
            person.position.set(px, Math.abs(Math.sin(animTimeSec * 4.2 + v * 1.8)) * 0.035, pz);
            person.rotation.y = Math.atan2(-Math.sin(theta) * 0.22, Math.cos(theta * 2) * 0.36);
            person.rotation.z = Math.sin(animTimeSec * 4.2 + v * 1.8) * 0.04;
          }
        } else if (anim.kind === 'vinyl' && anim.platter) {
          anim.platter.rotation.y -= simDt * 1.85;
        } else if (anim.kind === 'oak_swing' && anim.swingPivot) {
          anim.swingPivot.rotation.x = Math.sin(animTimeSec * 1.7 + phaseOffset) * 0.16;
          anim.swingPivot.rotation.z = Math.cos(animTimeSec * 0.9 + phaseOffset) * 0.04;
        } else if (anim.kind === 'apiary' && anim.bees) {
          for (let b = 0; b < anim.bees.length; b++) {
            const dir = b % 2 === 0 ? 1 : -1;
            anim.bees[b].rotation.y += simDt * (1.6 + b * 0.28) * dir;
            anim.bees[b].position.y = 0.56 + (b % 3) * 0.14 + Math.sin(animTimeSec * 5.2 + b * 1.7) * 0.05;
          }
        } else if (anim.kind === 'windmill' && anim.rotor) {
          anim.rotor.rotation.z -= simDt * 0.85;
        } else if (anim.kind === 'playground' && anim.swings) {
          for (let s = 0; s < anim.swings.length; s++) {
            anim.swings[s].rotation.x = Math.sin(animTimeSec * 2.2 + s * 1.4 + phaseOffset) * 0.32;
          }
        }
      }

      // Update pooled particle ring buffer (zero allocations)
      let anyParticleActive = false;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        if (!p.active) continue;
        anyParticleActive = true;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          _scale.set(0, 0, 0);
          _mat4.compose(_vec3A.set(0, -20, 0), _quat, _scale);
          particleInstanced.setMatrixAt(i, _mat4);
        } else {
          p.vy -= 11.5 * dt;
          p.x += p.vx * dt;
          p.y = Math.max(0.04, p.y + p.vy * dt);
          p.z += p.vz * dt;
          const s = 1 - p.life / p.maxLife;
          _scale.set(s, s, s);
          _mat4.compose(_vec3A.set(p.x, p.y, p.z), _quat, _scale);
          particleInstanced.setMatrixAt(i, _mat4);
        }
      }
      if (anyParticleActive) {
        particleInstanced.instanceMatrix.needsUpdate = true;
      }

      // Seasonal / Storm Weather Particles (Rain Streaks or Snowflakes)
      if (weatherInstanced) {
        const isSnow = Boolean(activeSeason?.snowActive) && !isStormActive;
        if ((isStormActive || isSnow) && modeScreen === 'playing') {
          weatherInstanced.visible = true;
          weatherMat.color.setHex(isStormActive ? 0xbae6fd : 0xf8fafc);
          weatherMat.opacity = isStormActive ? 0.58 : 0.78;
          for (let i = 0; i < weatherDrops.length; i++) {
            const drop = weatherDrops[i];
            const fallSpeed = isStormActive ? drop.speed : drop.speed * 0.16;
            drop.y -= fallSpeed * dt;
            drop.x += (isStormActive ? -1.4 : drop.drift) * dt;
            if (drop.y < 0.1) {
              drop.y = 20 + (i % 6);
              drop.x = ((i * 37) % 56) - 28;
            }
            if (isStormActive) {
              _scale.set(0.8, 1.4, 0.8);
            } else {
              _scale.set(2.2, 0.18, 2.2);
            }
            _mat4.compose(_vec3A.set(drop.x, drop.y, drop.z), _quat, _scale);
            weatherInstanced.setMatrixAt(i, _mat4);
          }
          weatherInstanced.instanceMatrix.needsUpdate = true;
        } else {
          weatherInstanced.visible = false;
        }
      }

      // Decaying camera shake on heavy structural pours
      if (traumaRef.current > 0.001) {
        const shake = traumaRef.current * traumaRef.current * 0.16;
        camera.position.x += (Math.random() - 0.5) * shake;
        camera.position.y += (Math.random() - 0.5) * shake;
        traumaRef.current = Math.max(0, traumaRef.current - dt * 1.4);
      }

      postFx.render(dt, photoModeRef.current && photoDofRef.current);

      if (photoCaptureNonceRef.current !== lastHandledPhotoNonce) {
        lastHandledPhotoNonce = photoCaptureNonceRef.current;
        try {
          const src = renderer.domElement;
          const out = document.createElement('canvas');
          out.width = src.width;
          out.height = src.height;
          const ctx = out.getContext('2d');
          if (ctx) {
            ctx.drawImage(src, 0, 0);
            const pad = Math.max(18, Math.round(out.width * 0.018));
            ctx.font = `700 ${Math.max(16, Math.round(out.width * 0.016))}px Georgia, serif`;
            ctx.textAlign = 'right';
            ctx.fillStyle = 'rgba(13, 17, 23, 0.72)';
            ctx.fillText('Timber & Mortar', out.width - pad + 2, out.height - pad + 2);
            ctx.fillStyle = '#f8f6f0';
            ctx.fillText('Timber & Mortar', out.width - pad, out.height - pad);
            const link = document.createElement('a');
            link.download = `timber-mortar-village-${Date.now()}.png`;
            link.href = out.toDataURL('image/png');
            link.click();
            callbacksRef.current.onPhotoCaptured?.();
          }
        } catch {
          // Ignore snapshot errors on restricted canvases
        }
      }

      // Update dev-only WebGL telemetry overlay & test render stats hook
      fpsAccumulatorSec += rawDt;
      fpsFrameCount += 1;
      if (fpsAccumulatorSec >= 0.3) {
        lastDisplayedFps = Math.max(1, Math.round(fpsFrameCount / fpsAccumulatorSec));
        fpsAccumulatorSec = 0;
        fpsFrameCount = 0;
        const info = renderer.info;
        const instStats = instancedParts.getDebugStats();
        (window as unknown as { __TM_RENDER_STATS__?: unknown }).__TM_RENDER_STATS__ = {
          calls: info.render.calls,
          triangles: info.render.triangles,
          geometries: info.memory.geometries,
          textures: info.memory.textures,
          fps: lastDisplayedFps,
          instancedBuckets: instStats.bucketCount,
          instancedCount: instStats.instanceCount,
        };
        if (devPerfVisibleRef.current && perfOverlayRef.current) {
          perfOverlayRef.current.textContent = `FPS ${lastDisplayedFps} · Calls ${info.render.calls} · Geos ${info.memory.geometries} · Tex ${info.memory.textures} · Tris ${info.render.triangles.toLocaleString()}`;
        }
      }

      // Zero-GC 3D-to-screen projection for floating income & villager thought popups
      const activePopups = worldPopupsRef.current;
      if (activePopups.length > 0 && modeScreen === 'playing') {
        const vw = container?.clientWidth || window.innerWidth;
        const vh = container?.clientHeight || window.innerHeight;
        for (let i = 0; i < activePopups.length; i++) {
          const item = activePopups[i];
          const el = popupElsRef.current.get(item.id);
          if (!el) continue;
          _vec3C.set(item.worldX, item.worldY, item.worldZ).project(camera);
          if (_vec3C.z < -1 || _vec3C.z > 1) {
            el.style.opacity = '0';
          } else {
            const sx = (_vec3C.x * 0.5 + 0.5) * vw;
            const sy = (-_vec3C.y * 0.5 + 0.5) * vh;
            el.style.opacity = '1';
            el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          }
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    applyLightingPreset(activeLightPreset);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      cancelTouchLongPress();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', cancelTouchLongPress);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTarget.dispose();
      disposeGroupResources(groundGrid, true);
      disposeGroupResources(upperStoryGrid, true);
      disposeGroupResources(environmentGroup, false);
      builtGroup.remove(instancedParts.root);
      instancedParts.dispose();
      bvhPickTarget?.dispose();
      bvhPickTarget = null;
      roomCeilingInstanced?.dispose();
      roomCeilingInstanced = null;
      roadDashGeo.dispose();
      roadDashInstanced.dispose();
      disposeGroupResources(builtGroup, false);
      disposeGroupResources(ghostGroup, false);
      for (const geo of colliderGeoCache.values()) geo.dispose();
      colliderGeoCache.clear();
      disposePartCache();
      roomCeilingGeo.dispose();
      roomCeilingMat.dispose();
      overlayUnitBoxGeo.dispose();
      stressGreenMat.dispose();
      stressAmberMat.dispose();
      stressRedMat.dispose();
      batchTileGeo.dispose();
      batchValidMat.dispose();
      batchInvalidMat.dispose();
      hillsGeo.dispose();
      hillsMat.dispose();
      meadowMat.dispose();
      gravelMat.dispose();
      roadMat.dispose();
      roadStripeMat.dispose();
      contactShadowMat.dispose();
      auraRingGeo.dispose();
      auraRingMat.dispose();
      hitInvisibleMat.dispose();
      expressCrateGeo.dispose();
      expressCrateMat.dispose();
      truckHitGeo.dispose();
      citizenHitGeo.dispose();
      fireCoreGeo.dispose();
      fireCoreMat.dispose();
      fireHitGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      weatherGeo.dispose();
      weatherMat.dispose();
      postFx.dispose();
      mats.dispose();
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div ref={mountRef} className="fixed inset-0 w-full h-full overflow-hidden" />
      <div
        ref={perfOverlayRef}
        data-testid="dev-perf-overlay"
        style={{ display: 'none' }}
        className="fixed bottom-3 right-3 z-40 pointer-events-none px-2.5 py-1 rounded bg-[#0f141a]/92 border border-white/15 text-[11px] font-mono-num tabular-nums text-[#7dd3fc] shadow-md"
      />
      <div
        ref={cursorChipRef}
        aria-hidden="true"
        style={{ display: 'none' }}
        className="fixed top-0 left-0 z-20 pointer-events-none px-2 py-0.5 rounded bg-[#161c24]/92 border text-[10.5px] font-medium whitespace-nowrap shadow-md max-w-[250px] truncate"
      />
      {screenState === 'playing' && worldPopups.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden="true">
          {worldPopups.map((popup) => (
            <div
              key={popup.id}
              ref={(el) => {
                if (el) popupElsRef.current.set(popup.id, el);
                else popupElsRef.current.delete(popup.id);
              }}
              style={{ opacity: 0 }}
              className={`absolute top-0 left-0 px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-lg whitespace-nowrap border ${
                popup.tone === 'gold'
                  ? 'bg-[#1a2b1d]/92 border-[#86efac]/55 text-[#fde68a] font-mono-num tabular-nums'
                  : popup.tone === 'thought'
                    ? 'bg-[#161c24]/92 border-[#7dd3fc]/45 text-[#e0f2fe]'
                    : 'bg-[#161c24]/92 border-[#d4a36a]/45 text-[#f8f6f0]'
              }`}
            >
              {popup.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
