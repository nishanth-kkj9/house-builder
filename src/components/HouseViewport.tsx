import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import {
  PART_DEFINITIONS,
  PLOT_CONFIGS,
  canPlaceSandboxPart,
  createTitleShowcasePlacements,
  getStoryBaseY,
  resolveSandboxPlacementTarget,
  type ConstructionGameState,
  type GameScreenState,
  type LightingPreset,
  type PartType,
  type PlotFocusId,
  type SandboxPlacement,
  type SandboxTarget,
} from '../game/constructionRules';
import {
  buildAmbientCitizen,
  buildConstructionPartMesh,
  buildJobsiteProps,
  createMaterialLibrary,
  type MaterialLibrary,
} from '../game/models';
import { createProceduralTextures } from '../game/textures';
import {
  evaluatePlacementSynergy,
  getPlotIdForCoord,
  getPlotRequiredRankTitle,
  isPlotUnlockedForMode,
  type GameMode,
  type SimSpeed,
} from '../game/villageGameplay';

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
  onAttemptPlaceSandbox: (target: SandboxTarget) => void;
  onAttemptDemolishSandbox: (placementId: string) => void;
  onSelectMoveTarget: (placementId: string) => void;
  onAttemptCompleteMove: (placementId: string, target: SandboxTarget) => void;
  onInteractActor: (
    kind: 'truck' | 'citizen',
    actorIndex: number,
    worldPos: { x: number; y: number; z: number },
  ) => void;
  onHoverChange: (info: HoverInfo | null) => void;
  onSimTick: (dt: number) => void;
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
  onAttemptPlaceSandbox,
  onAttemptDemolishSandbox,
  onSelectMoveTarget,
  onAttemptCompleteMove,
  onInteractActor,
  onHoverChange,
  onSimTick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const popupElsRef = useRef<Map<string, HTMLDivElement>>(new Map());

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
  const callbacksRef = useRef({
    onAttemptPlaceSandbox,
    onAttemptDemolishSandbox,
    onSelectMoveTarget,
    onAttemptCompleteMove,
    onInteractActor,
    onHoverChange,
    onSimTick,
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
  callbacksRef.current = {
    onAttemptPlaceSandbox,
    onAttemptDemolishSandbox,
    onSelectMoveTarget,
    onAttemptCompleteMove,
    onInteractActor,
    onHoverChange,
    onSimTick,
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

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 360);
    camera.position.set(16.5, 11.5, 19.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 5;
    controls.maxDistance = 108;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 1.2, -5.0);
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
            p.partType === 'skylight_roof' ||
            p.partType === 'porch_roof' ||
            p.partType === 'bakery_cafe' ||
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
    scene.add(meadow);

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
    scene.add(distantHills);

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
    scene.add(highStreet);

    const northLane = new THREE.Mesh(new THREE.BoxGeometry(78, 0.03, 3.6), roadMat);
    northLane.position.set(0, -0.018, -6.6);
    northLane.receiveShadow = true;
    scene.add(northLane);

    for (const ax of [-8.0, 8.0]) {
      const avenue = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.028, 36.4), roadMat);
      avenue.position.set(ax, -0.019, -6.6);
      avenue.receiveShadow = true;
      scene.add(avenue);
    }

    for (let dx = -34; dx <= 34; dx += 4.2) {
      const dashS = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.01, 0.14), roadStripeMat);
      dashS.position.set(dx, 0.002, 11.4);
      scene.add(dashS);
      if (Math.abs(dx - -8) > 1.5 && Math.abs(dx - 8) > 1.5) {
        const dashN = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.01, 0.12), roadStripeMat);
        dashN.position.set(dx, 0.002, -6.6);
        scene.add(dashN);
      }
    }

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
      scene.add(pad);

      if (plotCfg.offsetGz === 0) {
        const driveway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 4.4), gravelMat);
        driveway.position.set(plotCfg.centerX - 3.2, -0.014, 8.2);
        driveway.receiveShadow = true;
        scene.add(driveway);
      } else {
        const walkway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 3.4), gravelMat);
        walkway.position.set(plotCfg.centerX, -0.014, -9.2);
        walkway.receiveShadow = true;
        scene.add(walkway);
      }

      const lotShadow = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 13.0), contactShadowMat);
      lotShadow.rotation.x = -Math.PI / 2;
      lotShadow.position.set(plotCfg.centerX, 0.015, plotCfg.centerZ);
      scene.add(lotShadow);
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
    scene.add(groundGrid);

    const upperStoryGrid = createNeighborhoodGrid(0x38bdf8, 0xd4a36a, 0.34);
    upperStoryGrid.position.y = 2.62;
    upperStoryGrid.visible = false;
    scene.add(upperStoryGrid);

    // Static village staging props, forest grove, perimeter fence & streetlamps
    const jobsiteProps = buildJobsiteProps(mats);
    scene.add(jobsiteProps);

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

    // Ambient strolling villagers along village sidewalks & Town Square (visibility scales with population)
    const walkerRoutes: Array<{
      x0: number;
      z0: number;
      x1: number;
      z1: number;
      speed: number;
      phase: number;
    }> = [
      { x0: -22, z0: 9.2, x1: 22, z1: 9.2, speed: 1.55, phase: 0.1 },
      { x0: -5, z0: -11.5, x1: 5, z1: -11.5, speed: 1.25, phase: 1.4 },
      { x0: -8.8, z0: -20, x1: -8.8, z1: 8, speed: 1.45, phase: 2.3 },
      { x0: 8.8, z0: 8, x1: 8.8, z1: -20, speed: 1.4, phase: 3.7 },
      { x0: -20, z0: -8.8, x1: 20, z1: -8.8, speed: 1.5, phase: 4.5 },
      { x0: 14, z0: 9.0, x1: -16, z1: 9.0, speed: 1.35, phase: 5.2 },
    ];
    const citizenHitGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.7, 8);
    const ambientWalkers = walkerRoutes.map((route, idx) => {
      const mesh = buildAmbientCitizen(mats, idx);
      const hitMesh = new THREE.Mesh(citizenHitGeo, hitInvisibleMat);
      hitMesh.position.y = 0.85;
      hitMesh.userData = { actorKind: 'citizen', actorIndex: idx };
      mesh.add(hitMesh);
      actorHitMeshes.push(hitMesh);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, route };
    });

    // Containers for built parts, colliders, and ghost preview + adjacency aura ring
    const builtGroup = new THREE.Group();
    const colliderGroup = new THREE.Group();
    const ghostGroup = new THREE.Group();
    scene.add(builtGroup, colliderGroup, ghostGroup);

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

    function clearGroup(g: THREE.Group) {
      while (g.children.length > 0) {
        const child = g.children[0];
        g.remove(child);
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
      }
    }

    // Track current ghost cache so we don't rebuild ghost every frame
    let activeGhostKey = '';
    let activeGhostValid = true;
    const titleShowcase = createTitleShowcasePlacements();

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
      if (!partType || screenRef.current !== 'playing') {
        ghostGroup.visible = false;
        return;
      }
      const key = `${partType}_${variant ?? 'solid'}_${style ?? 'linen'}_${valid ? '1' : '0'}`;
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
      ghostGroup.position.set(worldX, worldY, worldZ);
      ghostGroup.rotation.y = rotY;
      ghostGroup.visible = true;
    }

    // Synchronize Three.js scene objects with ConstructionGameState
    function syncSceneWithState() {
      const state = gameRef.current;
      const isTitle = screenRef.current === 'title';
      const activeList = isTitle ? titleShowcase : state.sandboxPlacements;

      upperStoryGrid.position.y = getStoryBaseY(state.activeStory) + 0.02;
      upperStoryGrid.visible = state.activeStory > 1 && screenRef.current === 'playing';

      updatePlotInteriorLights(lightingRef.current, activeList);

      clearGroup(colliderGroup);
      raycastColliders.length = 0;

      const activeIds = new Set(activeList.map((p) => p.id));
      for (const [id, mesh] of builtMeshes.entries()) {
        if (!activeIds.has(id)) {
          builtGroup.remove(mesh);
          builtMeshes.delete(id);
          animatedAnimalGroups.delete(mesh);
        }
      }
      const movingId = !isTitle && state.selectedTool === 'move' ? movingPlacementIdRef.current : null;
      const needsPickColliders =
        !isTitle && (state.selectedTool === 'demolish' || (state.selectedTool === 'move' && !movingId));

      for (const p of activeList) {
        const meshKey = `${p.partType}_${p.variant ?? ''}_${p.style ?? ''}`;
        let mesh = builtMeshes.get(p.id);
        let replacedInPlace = false;
        if (mesh && mesh.userData.meshKey !== meshKey) {
          builtGroup.remove(mesh);
          builtMeshes.delete(p.id);
          animatedAnimalGroups.delete(mesh);
          mesh = undefined;
          replacedInPlace = true;
        }
        if (!mesh) {
          mesh = buildConstructionPartMesh(p.partType, mats, p.variant, p.style);
          mesh.userData.meshKey = meshKey;
          mesh.userData.lastX = p.worldX;
          mesh.userData.lastY = p.worldY;
          mesh.userData.lastZ = p.worldZ;
          mesh.userData.lastRotY = p.rotY;
          const dropOffset = isTitle || replacedInPlace ? 0 : 0.75;
          mesh.position.set(p.worldX, p.worldY + dropOffset, p.worldZ);
          mesh.rotation.y = p.rotY;
          builtGroup.add(mesh);
          builtMeshes.set(p.id, mesh);
          if (mesh.userData.animalAnim) {
            animatedAnimalGroups.add(mesh);
          }
          if (!isTitle && !replacedInPlace) {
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
          if (!isTitle) {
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

        const hiddenByCutaway =
          !isTitle && cutawayAboveRef.current && p.story > state.activeStory;
        const hiddenWhileMoving = Boolean(movingId && p.id === movingId);
        mesh.visible = !hiddenByCutaway && !hiddenWhileMoving;

        if (needsPickColliders && !hiddenByCutaway) {
          const [w, h, d, yOff] = getSlotDimensions(p.partType);
          const colMesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            new THREE.MeshBasicMaterial({ visible: false }),
          );
          colMesh.position.set(p.worldX, p.worldY + yOff, p.worldZ);
          colMesh.rotation.y = p.rotY;
          colMesh.userData = { kind: 'sandbox_built', placementId: p.id };
          colliderGroup.add(colMesh);
          raycastColliders.push(colMesh);
        }
      }
    }

    syncSceneRef.current = syncSceneWithState;
    syncSceneWithState();

    // Pointer hover & click tracking (distinguishing camera drag vs placement click)
    let hasPointer = false;
    let pointerDownPos = { x: 0, y: 0 };
    let isDraggingLook = false;
    let walkYaw = 0;
    let walkPitch = -0.04;
    let prevWalkMode = false;
    let lastHoverTarget: {
      kind: 'sandbox' | 'demolish_sandbox' | 'pick_move' | 'place_move' | 'actor';
      placementId?: string;
      sandboxTarget?: SandboxTarget;
      actorKind?: 'truck' | 'citizen';
      actorIndex?: number;
      worldPos?: { x: number; y: number; z: number };
    } | null = null;
    let lastHoverTime = 0;

    function updatePointerNDC(e: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      hasPointer = true;
    }

    function evaluateHover(e?: PointerEvent) {
      if (screenRef.current !== 'playing') {
        ghostGroup.visible = false;
        auraRingMesh.visible = false;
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

      if (state.selectedTool !== 'demolish' && !movingPlacementIdRef.current) {
        const actorHits = _raycaster.intersectObjects(actorHitMeshes, false);
        for (const hit of actorHits) {
          const ud = hit.object.userData as { actorKind?: 'truck' | 'citizen'; actorIndex?: number };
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
          if (ud.actorKind === 'citizen' && typeof ud.actorIndex === 'number') {
            const walker = ambientWalkers[ud.actorIndex];
            if (walker && walker.mesh.visible) {
              lastHoverTarget = {
                kind: 'actor',
                actorKind: 'citizen',
                actorIndex: ud.actorIndex,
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
                label: 'Villager — Click to hear what they think of town!',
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
          const pid = hits[0].object.userData.placementId as string;
          const found = state.sandboxPlacements.find((p: SandboxPlacement) => p.id === pid);
          if (found) {
            const def = PART_DEFINITIONS[found.partType];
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
            callbacksRef.current.onHoverChange({
              label: `Remove ${def.name} (${found.story}F) · +$${def.refund.toLocaleString()}`,
              valid: true,
            });
            renderer.domElement.style.cursor = 'pointer';
            return;
          }
        }
        lastHoverTarget = null;
        ghostGroup.visible = false;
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
            const pid = hits[0].object.userData.placementId as string;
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
      if (walkModeRef.current && e.button === 0) {
        isDraggingLook = true;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDraggingLook = false;
      if (e.button !== 0 || screenRef.current !== 'playing') return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // User orbited camera

      evaluateHover(e);
      if (!lastHoverTarget) return;

      if (lastHoverTarget.kind === 'actor' && lastHoverTarget.actorKind && lastHoverTarget.worldPos) {
        spawnBurstRef.current?.(
          lastHoverTarget.worldPos.x,
          lastHoverTarget.worldPos.y,
          lastHoverTarget.worldPos.z,
          lastHoverTarget.actorKind === 'truck' ? 0xfbbf24 : 0x38bdf8,
          lastHoverTarget.actorKind === 'truck' ? 14 : 8,
        );
        callbacksRef.current.onInteractActor(
          lastHoverTarget.actorKind,
          lastHoverTarget.actorIndex ?? 0,
          lastHoverTarget.worldPos,
        );
      } else if (lastHoverTarget.kind === 'sandbox' && lastHoverTarget.sandboxTarget) {
        callbacksRef.current.onAttemptPlaceSandbox(lastHoverTarget.sandboxTarget);
      } else if (lastHoverTarget.kind === 'demolish_sandbox' && lastHoverTarget.placementId) {
        callbacksRef.current.onAttemptDemolishSandbox(lastHoverTarget.placementId);
      } else if (lastHoverTarget.kind === 'pick_move' && lastHoverTarget.placementId) {
        callbacksRef.current.onSelectMoveTarget(lastHoverTarget.placementId);
      } else if (
        lastHoverTarget.kind === 'place_move' &&
        lastHoverTarget.placementId &&
        lastHoverTarget.sandboxTarget
      ) {
        callbacksRef.current.onAttemptCompleteMove(
          lastHoverTarget.placementId,
          lastHoverTarget.sandboxTarget,
        );
      }
    };

    const onPointerLeave = () => {
      hasPointer = false;
      lastHoverTarget = null;
      ghostGroup.visible = false;
      auraRingMesh.visible = false;
      callbacksRef.current.onHoverChange(null);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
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
      keysHeld.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
    };
    const clearKeys = () => keysHeld.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);

    // WebGL context loss guard
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // ResizeObserver for clean full-viewport adaptation
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Main loop (GPU: rAF, Software WebGL: afterDraw(tick))
    let lastTimeMs = performance.now();
    let frameId = 0;
    let disposed = false;
    let titleOrbitAngle = 0.72;
    let simElapsedSec = 0;
    let activeLightPreset: LightingPreset = lightingRef.current;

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
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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
      if (disposed) return;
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

      const modeScreen = screenRef.current;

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

          const panForward =
            (keysHeld.has('KeyW') || keysHeld.has('ArrowUp') ? 1 : 0) -
            (keysHeld.has('KeyS') || keysHeld.has('ArrowDown') ? 1 : 0);
          const panRight =
            (keysHeld.has('KeyD') || keysHeld.has('ArrowRight') ? 1 : 0) -
            (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft') ? 1 : 0);

          if (isWalk) {
            if (keysHeld.has('KeyQ')) walkYaw += dt * 1.8;
            if (keysHeld.has('KeyE')) walkYaw -= dt * 1.8;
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
          } else if (panForward !== 0 || panRight !== 0) {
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

      // Animate newly dropped parts (spring settle + squash-and-stretch)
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

      // Ambient citizens strolling village streets based on population
      const visibleWalkers = modeScreen === 'title' ? 6 : ambientWalkerCountRef.current;
      for (let i = 0; i < ambientWalkers.length; i++) {
        const { mesh, route } = ambientWalkers[i];
        mesh.visible = i < visibleWalkers;
        if (!mesh.visible) continue;
        const dist = Math.hypot(route.x1 - route.x0, route.z1 - route.z0) || 1;
        const t = ((animTimeSec * route.speed) / dist + route.phase) % 2;
        const forward = t < 1;
        const p = forward ? t : 2 - t;
        const wx = THREE.MathUtils.lerp(route.x0, route.x1, p);
        const wz = THREE.MathUtils.lerp(route.z0, route.z1, p);
        mesh.position.set(wx, Math.abs(Math.sin(animTimeSec * 6.4 + i)) * 0.035, wz);
        const dx = forward ? route.x1 - route.x0 : route.x0 - route.x1;
        const dz = forward ? route.z1 - route.z0 : route.z0 - route.z1;
        mesh.rotation.y = Math.atan2(dx, dz);
        const legs = mesh.userData.legs as THREE.Mesh[] | undefined;
        if (legs && legs.length === 2) {
          const stride = Math.sin(animTimeSec * 6.4 + i) * 0.42;
          legs[0].rotation.x = stride;
          legs[1].rotation.x = -stride;
        }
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

      // Decaying camera shake on heavy structural pours
      if (traumaRef.current > 0.001) {
        const shake = traumaRef.current * traumaRef.current * 0.16;
        camera.position.x += (Math.random() - 0.5) * shake;
        camera.position.y += (Math.random() - 0.5) * shake;
        traumaRef.current = Math.max(0, traumaRef.current - dt * 1.4);
      }

      renderer.render(scene, camera);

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
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTarget.dispose();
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
      particleGeo.dispose();
      particleMat.dispose();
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
