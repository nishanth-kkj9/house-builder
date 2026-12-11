import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import {
  PART_DEFINITIONS,
  type ExteriorStyleId,
  type PartType,
  type SandboxPlacement,
  type StoryLevel,
} from './constructionRules';
import { computeDecorations, serializeDecorationsKey } from './adjacency';
import { buildConstructionPartMesh, disposeGroupResources, type MaterialLibrary } from './models';

export const INSTANCED_PART_TYPES = new Set<PartType>([
  // Phase 1: Base & Decks
  'foundation_slab',
  'porch_footing',
  'garage_slab',
  'balcony_deck',
  // Phase 2: Framing
  'stud_wall',
  'window_frame',
  'door_frame',
  'interior_wall',
  'roof_truss',
  'porch_frame',
  'arch_opening',
  // Phase 3: Cladding & Roof
  'wall_cladding',
  'window_unit',
  'door_unit',
  'roof_shingles',
  'metal_roof',
  'porch_roof',
  'garage_door',
  'skylight_roof',
  // Phase 4: Finish & Yard
  'hardwood_floor',
  'porch_deck',
  'stone_chimney',
  'hvac_utility',
  'front_walkway',
  'pergola_patio',
  'garden_fence',
  'outdoor_bbq_grill',
  // Phase 5: Furniture (static)
  'sofa_set',
  'dining_set',
  'bed_set',
  'kitchen_counter',
  'desk_set',
  'staircase_unit',
  'fireplace_hearth',
  'bathroom_vanity',
  'grand_piano',
  'library_reading_nook',
  // Phase 6: Electronics & Appliances (static)
  'tv_entertainment',
  'refrigerator_unit',
  'washer_dryer',
  'gaming_pc_setup',
  'espresso_microwave',
  'home_server_solar',
  'home_theater_projector',
  'ev_wall_charger',
  'home_gym_rack',
  // Phase 7: Plants (static)
  'potted_fiddle_fig',
  'monstera_planter',
  'olive_tree_pot',
  'flower_garden_bed',
  'japanese_maple',
  'cypress_hedge',
  'bamboo_planter',
  'glass_greenhouse',
  // Phase 9: Village & Civic (static)
  'cobble_street',
  'village_lamp_bench',
  'market_stall',
  'bakery_cafe',
  'village_gazebo',
  'craft_barn',
  'timber_bridge',
  'corner_general_store',
  'transit_bike_shelter',
]);

export function isInstancedPartType(partType: PartType): boolean {
  return INSTANCED_PART_TYPES.has(partType);
}

interface MergedMaterialBatch {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  isTransparent: boolean;
}

interface InstancedBucket {
  meshKey: string;
  batches: MergedMaterialBatch[];
  meshes: THREE.InstancedMesh[];
  capacity: number;
  entries: InstancedEntry[];
}

export interface InstancedEntry {
  id: string;
  meshKey: string;
  partType: PartType;
  story: StoryLevel;
  worldX: number;
  worldY: number;
  worldZ: number;
  rotY: number;
  curY: number;
  velocityY: number;
  squash: number;
  settled: boolean;
  visible: boolean;
  slotIndex: number;
  bucket: InstancedBucket | null;
}

export interface InstancedSyncOptions {
  isTitle: boolean;
  cutawayAbove: boolean;
  activeStory: StoryLevel;
  movingId: string | null;
  reducedMotion: boolean;
}

export interface InstancedSyncEvents {
  newlyAnimated: SandboxPlacement[];
  movedAnimated: SandboxPlacement[];
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _euler = new THREE.Euler(0, 0, 0);
const _mat4 = new THREE.Matrix4();

function normalizeGeometryForMerge(geo: THREE.BufferGeometry, matrixWorld: THREE.Matrix4): THREE.BufferGeometry {
  const normalized = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const attrName of Object.keys(normalized.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      normalized.deleteAttribute(attrName);
    }
  }
  normalized.applyMatrix4(matrixWorld);
  if (!normalized.attributes.normal) {
    normalized.computeVertexNormals();
  }
  if (!normalized.attributes.uv) {
    const count = normalized.attributes.position.count;
    normalized.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return normalized;
}

export function extractPrototypeBatches(
  partType: PartType,
  mats: MaterialLibrary,
  variant?: 'solid' | 'window' | 'door',
  style?: ExteriorStyleId,
  decorations?: ReturnType<typeof computeDecorations>,
): MergedMaterialBatch[] {
  const group = buildConstructionPartMesh(partType, mats, variant, style, decorations);
  group.position.set(0, 0, 0);
  group.rotation.set(0, 0, 0);
  group.scale.set(1, 1, 1);
  group.updateMatrixWorld(true);

  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return;
    const list = byMaterial.get(mat) ?? [];
    list.push(normalizeGeometryForMerge(mesh.geometry, mesh.matrixWorld));
    byMaterial.set(mat, list);
  });

  const result: MergedMaterialBatch[] = [];
  for (const [material, geos] of byMaterial.entries()) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) {
      for (const g of geos) g.dispose();
    }
    if (merged) {
      merged.computeBoundingSphere();
      result.push({
        geometry: merged,
        material,
        isTransparent: Boolean((material as THREE.Material & { transparent?: boolean }).transparent),
      });
    }
  }

  disposeGroupResources(group, false);
  return result;
}

export class InstancedPartManager {
  public readonly root = new THREE.Group();
  private readonly settledRoot = new THREE.Group();
  private readonly mats: MaterialLibrary;
  private readonly protoCache = new Map<string, MergedMaterialBatch[]>();
  private readonly buckets = new Map<string, InstancedBucket>();
  private readonly entriesById = new Map<string, InstancedEntry>();
  private readonly animatingIds = new Set<string>();
  private lastSettledSignature = '';
  private settledEntryCount = 0;

  constructor(mats: MaterialLibrary) {
    this.mats = mats;
    this.root.name = 'instanced_parts_root';
    this.settledRoot.name = 'settled_batched_root';
    this.root.add(this.settledRoot);
  }

  private clearSettledMeshes(): void {
    while (this.settledRoot.children.length > 0) {
      const child = this.settledRoot.children[0] as THREE.Mesh;
      this.settledRoot.remove(child);
      if (child.geometry) {
        child.geometry.dispose();
      }
    }
    this.lastSettledSignature = '';
    this.settledEntryCount = 0;
  }

  private getOrCreateBatches(
    p: SandboxPlacement,
    decorations: ReturnType<typeof computeDecorations>,
    meshKey: string,
  ): MergedMaterialBatch[] {
    let batches = this.protoCache.get(meshKey);
    if (!batches) {
      batches = extractPrototypeBatches(p.partType, this.mats, p.variant, p.style, decorations);
      this.protoCache.set(meshKey, batches);
    }
    return batches;
  }

  private ensureBucket(meshKey: string, batches: MergedMaterialBatch[], requiredCount: number): InstancedBucket {
    let bucket = this.buckets.get(meshKey);
    const targetCap = Math.max(16, 1 << Math.ceil(Math.log2(Math.max(16, requiredCount))));

    if (!bucket) {
      const meshes = batches.map((b) => {
        const im = new THREE.InstancedMesh(b.geometry, b.material, targetCap);
        im.count = 0;
        im.frustumCulled = false;
        im.castShadow = !b.isTransparent;
        im.receiveShadow = !b.isTransparent;
        if (b.isTransparent) im.renderOrder = 4;
        this.root.add(im);
        return im;
      });
      bucket = {
        meshKey,
        batches,
        meshes,
        capacity: targetCap,
        entries: [],
      };
      this.buckets.set(meshKey, bucket);
      return bucket;
    }

    if (requiredCount > bucket.capacity) {
      for (const oldIm of bucket.meshes) {
        this.root.remove(oldIm);
        oldIm.dispose();
      }
      bucket.capacity = targetCap;
      bucket.meshes = bucket.batches.map((b) => {
        const im = new THREE.InstancedMesh(b.geometry, b.material, targetCap);
        im.count = 0;
        im.frustumCulled = false;
        im.castShadow = !b.isTransparent;
        im.receiveShadow = !b.isTransparent;
        if (b.isTransparent) im.renderOrder = 4;
        this.root.add(im);
        return im;
      });
    }

    return bucket;
  }

  private writeEntryMatrix(entry: InstancedEntry): void {
    if (!entry.bucket || entry.slotIndex < 0) return;
    const sy = entry.settled ? 1 - entry.squash : 1;
    const sxz = entry.settled ? 1 + entry.squash * 0.45 : 1;
    _pos.set(entry.worldX, entry.curY, entry.worldZ);
    _euler.set(0, entry.rotY, 0);
    _quat.setFromEuler(_euler);
    _scale.set(sxz, sy, sxz);
    _mat4.compose(_pos, _quat, _scale);
    for (const im of entry.bucket.meshes) {
      im.setMatrixAt(entry.slotIndex, _mat4);
    }
  }

  public sync(activeList: SandboxPlacement[], opts: InstancedSyncOptions): InstancedSyncEvents {
    const newlyAnimated: SandboxPlacement[] = [];
    const movedAnimated: SandboxPlacement[] = [];
    const nextIds = new Set<string>();
    const skipBulkDrop = opts.isTitle || opts.reducedMotion || activeList.length > 24;
    const useSettledBatch = activeList.length > 24;
    const settledItems: Array<{ entry: InstancedEntry; batches: MergedMaterialBatch[] }> = [];

    for (const bucket of this.buckets.values()) {
      bucket.entries.length = 0;
    }

    const wantedPerBucket = new Map<string, number>();
    const prepared: Array<{
      p: SandboxPlacement;
      meshKey: string;
      batches: MergedMaterialBatch[];
      visible: boolean;
    }> = [];

    for (const p of activeList) {
      if (!isInstancedPartType(p.partType)) continue;
      nextIds.add(p.id);
      const decorations = computeDecorations(p, activeList);
      const decKey = serializeDecorationsKey(decorations);
      const meshKey = `${p.partType}_${p.variant ?? 'solid'}_${p.style ?? 'linen'}_${decKey}`;
      const batches = this.getOrCreateBatches(p, decorations, meshKey);
      const hiddenByCutaway = !opts.isTitle && opts.cutawayAbove && p.story > opts.activeStory;
      const hiddenWhileMoving = Boolean(opts.movingId && p.id === opts.movingId);
      const visible = !hiddenByCutaway && !hiddenWhileMoving;
      if (visible && !useSettledBatch) {
        wantedPerBucket.set(meshKey, (wantedPerBucket.get(meshKey) ?? 0) + 1);
      }
      prepared.push({ p, meshKey, batches, visible });
    }

    // Remove deleted placements
    for (const id of Array.from(this.entriesById.keys())) {
      if (!nextIds.has(id)) {
        this.entriesById.delete(id);
        this.animatingIds.delete(id);
      }
    }

    for (const item of prepared) {
      const { p, meshKey, batches, visible } = item;
      let entry = this.entriesById.get(p.id);
      const isNew = !entry;
      const replacedInPlace = Boolean(entry && entry.meshKey !== meshKey);

      if (!entry) {
        const dropOffset = skipBulkDrop ? 0 : 0.75;
        entry = {
          id: p.id,
          meshKey,
          partType: p.partType,
          story: p.story,
          worldX: p.worldX,
          worldY: p.worldY,
          worldZ: p.worldZ,
          rotY: p.rotY,
          curY: p.worldY + dropOffset,
          velocityY: -2.2,
          squash: 0,
          settled: dropOffset === 0,
          visible,
          slotIndex: -1,
          bucket: null,
        };
        this.entriesById.set(p.id, entry);
        if (dropOffset > 0) {
          this.animatingIds.add(p.id);
          newlyAnimated.push(p);
        }
      } else {
        const moved =
          entry.worldX !== p.worldX ||
          entry.worldY !== p.worldY ||
          entry.worldZ !== p.worldZ ||
          entry.rotY !== p.rotY;
        entry.meshKey = meshKey;
        entry.story = p.story;
        entry.visible = visible;
        if (replacedInPlace) {
          entry.worldX = p.worldX;
          entry.worldY = p.worldY;
          entry.worldZ = p.worldZ;
          entry.rotY = p.rotY;
          entry.curY = p.worldY;
          entry.squash = 0;
          entry.settled = true;
          this.animatingIds.delete(p.id);
        } else if (moved) {
          entry.worldX = p.worldX;
          entry.worldY = p.worldY;
          entry.worldZ = p.worldZ;
          entry.rotY = p.rotY;
          if (!skipBulkDrop) {
            entry.curY = p.worldY + 0.55;
            entry.velocityY = -2.0;
            entry.squash = 0;
            entry.settled = false;
            this.animatingIds.add(p.id);
            movedAnimated.push(p);
          } else {
            entry.curY = p.worldY;
            entry.squash = 0;
            entry.settled = true;
            this.animatingIds.delete(p.id);
          }
        }
      }

      const needsBucket = !useSettledBatch || this.animatingIds.has(p.id);
      if (visible && needsBucket) {
        const bucket = this.ensureBucket(meshKey, batches, Math.max(1, wantedPerBucket.get(meshKey) ?? 1));
        entry.bucket = bucket;
        entry.slotIndex = bucket.entries.length;
        bucket.entries.push(entry);
      } else if (visible) {
        entry.bucket = null;
        entry.slotIndex = -1;
        settledItems.push({ entry, batches });
      } else {
        entry.bucket = null;
        entry.slotIndex = -1;
      }
    }

    for (const bucket of this.buckets.values()) {
      const count = bucket.entries.length;
      for (let i = 0; i < count; i++) {
        this.writeEntryMatrix(bucket.entries[i]);
      }
      for (const im of bucket.meshes) {
        im.count = count;
        im.visible = count > 0;
        if (count > 0) {
          im.instanceMatrix.needsUpdate = true;
        }
      }
    }

    if (!useSettledBatch || settledItems.length === 0) {
      if (this.settledRoot.children.length > 0 || this.settledEntryCount > 0) {
        this.clearSettledMeshes();
      }
    } else {
      const sigParts: string[] = [];
      for (const item of settledItems) {
        const e = item.entry;
        sigParts.push(`${e.id}:${e.meshKey}:${e.worldX.toFixed(3)},${e.worldY.toFixed(3)},${e.worldZ.toFixed(3)},${e.rotY.toFixed(3)}`);
      }
      const sig = sigParts.join(';');
      if (sig !== this.lastSettledSignature) {
        this.clearSettledMeshes();
        const byMat = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; isTransparent: boolean }>();
        for (const item of settledItems) {
          const e = item.entry;
          _pos.set(e.worldX, e.worldY, e.worldZ);
          _euler.set(0, e.rotY, 0);
          _quat.setFromEuler(_euler);
          _scale.set(1, 1, 1);
          _mat4.compose(_pos, _quat, _scale);
          for (const b of item.batches) {
            const g = b.geometry.clone();
            g.applyMatrix4(_mat4);
            let group = byMat.get(b.material);
            if (!group) {
              group = { geos: [], isTransparent: b.isTransparent };
              byMat.set(b.material, group);
            }
            group.geos.push(g);
          }
        }
        for (const [material, group] of byMat.entries()) {
          const merged = group.geos.length === 1 ? group.geos[0] : mergeGeometries(group.geos, false);
          if (group.geos.length > 1) {
            for (const g of group.geos) g.dispose();
          }
          if (merged) {
            merged.computeBoundingSphere();
            const mesh = new THREE.Mesh(merged, material);
            mesh.castShadow = !group.isTransparent;
            mesh.receiveShadow = !group.isTransparent;
            if (group.isTransparent) mesh.renderOrder = 4;
            this.settledRoot.add(mesh);
          }
        }
        this.lastSettledSignature = sig;
        this.settledEntryCount = settledItems.length;
      }
    }

    return { newlyAnimated, movedAnimated };
  }

  public tickAnimation(dt: number): void {
    if (this.animatingIds.size === 0) return;
    const dirtyBuckets = new Set<InstancedBucket>();

    for (const id of Array.from(this.animatingIds)) {
      const entry = this.entriesById.get(id);
      if (!entry || !entry.visible || entry.slotIndex < 0 || !entry.bucket) {
        if (entry) {
          entry.curY = entry.worldY;
          entry.squash = 0;
          entry.settled = true;
        }
        this.animatingIds.delete(id);
        continue;
      }

      if (entry.curY > entry.worldY) {
        entry.velocityY -= 26 * dt;
        entry.curY += entry.velocityY * dt;
        if (entry.curY <= entry.worldY) {
          entry.curY = entry.worldY;
          entry.squash = 0.14;
          entry.settled = true;
        }
      } else if (entry.settled) {
        entry.squash = THREE.MathUtils.damp(entry.squash, 0, 14, dt);
        if (Math.abs(entry.squash) < 0.002) {
          entry.squash = 0;
          this.animatingIds.delete(id);
        }
      }

      this.writeEntryMatrix(entry);
      if (entry.bucket) dirtyBuckets.add(entry.bucket);
    }

    for (const bucket of dirtyBuckets) {
      for (const im of bucket.meshes) {
        im.instanceMatrix.needsUpdate = true;
      }
    }
  }

  public getDebugStats(): { bucketCount: number; instanceCount: number } {
    let instanceCount = this.settledEntryCount;
    let activeBuckets = 0;
    for (const b of this.buckets.values()) {
      if (b.entries.length > 0) {
        activeBuckets += 1;
        instanceCount += b.entries.length;
      }
    }
    return {
      bucketCount: activeBuckets + this.settledRoot.children.length,
      instanceCount,
    };
  }

  public dispose(): void {
    this.clearSettledMeshes();
    for (const bucket of this.buckets.values()) {
      for (const im of bucket.meshes) {
        this.root.remove(im);
        im.dispose();
      }
    }
    this.buckets.clear();
    for (const batches of this.protoCache.values()) {
      for (const b of batches) {
        b.geometry.dispose();
      }
    }
    this.protoCache.clear();
    this.entriesById.clear();
    this.animatingIds.clear();
  }
}

export interface BvhPickTarget {
  mesh: THREE.Mesh;
  placementIds: string[];
  dispose: () => void;
}

const _boxGeoTemplate = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const _bvhMat = new THREE.Matrix4();
const _bvhPos = new THREE.Vector3();
const _bvhQuat = new THREE.Quaternion();
const _bvhScale = new THREE.Vector3();
const _bvhEuler = new THREE.Euler();

export function buildBvhPickTarget(
  items: Array<{
    id: string;
    w: number;
    h: number;
    d: number;
    x: number;
    y: number;
    z: number;
    rotY: number;
  }>,
  material: THREE.Material,
): BvhPickTarget | null {
  if (items.length === 0) return null;

  const geos: THREE.BufferGeometry[] = [];
  const placementIds: string[] = [];

  for (const item of items) {
    const g = _boxGeoTemplate.clone();
    _bvhPos.set(item.x, item.y, item.z);
    _bvhEuler.set(0, item.rotY, 0);
    _bvhQuat.setFromEuler(_bvhEuler);
    _bvhScale.set(item.w, item.h, item.d);
    _bvhMat.compose(_bvhPos, _bvhQuat, _bvhScale);
    g.applyMatrix4(_bvhMat);
    geos.push(g);
    placementIds.push(item.id);
  }

  const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
  if (geos.length > 1) {
    for (const g of geos) g.dispose();
  }
  if (!merged) return null;

  const geoWithBvh = merged as THREE.BufferGeometry & {
    computeBoundsTree?: typeof computeBoundsTree;
    disposeBoundsTree?: typeof disposeBoundsTree;
  };
  geoWithBvh.computeBoundsTree = computeBoundsTree;
  geoWithBvh.disposeBoundsTree = disposeBoundsTree;
  geoWithBvh.computeBoundsTree();

  const mesh = new THREE.Mesh(merged, material);
  mesh.raycast = acceleratedRaycast;
  mesh.userData = { kind: 'bvh_pick_mesh', placementIds };

  return {
    mesh,
    placementIds,
    dispose: () => {
      geoWithBvh.disposeBoundsTree?.();
      merged.dispose();
    },
  };
}

export function resolveBvhHitPlacementId(hit: THREE.Intersection): string | null {
  const ids = hit.object.userData?.placementIds as string[] | undefined;
  if (!ids || typeof hit.faceIndex !== 'number') return null;
  const idx = Math.floor(hit.faceIndex / 12);
  return ids[idx] ?? null;
}

export function getPartAccentColorHex(partType: PartType): number {
  return parseInt(PART_DEFINITIONS[partType].accentColor.replace('#', ''), 16);
}
