import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ExteriorStyleId, PartType } from '../constructionRules';
import type { MaterialLibrary } from './materials';

const partPrototypeCache = new Map<string, THREE.Group>();
let cachedMatsIdentity: MaterialLibrary | null = null;

function collectProtectedAnimNodes(val: unknown, out: Set<THREE.Object3D>): void {
  if (!val) return;
  if (val instanceof THREE.Object3D) {
    val.traverse((child) => out.add(child));
  } else if (Array.isArray(val)) {
    for (const item of val) collectProtectedAnimNodes(item, out);
  } else if (typeof val === 'object') {
    for (const v of Object.values(val as Record<string, unknown>)) {
      collectProtectedAnimNodes(v, out);
    }
  }
}

function normalizeMeshGeometry(geo: THREE.BufferGeometry, matrixWorld: THREE.Matrix4): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const attr of Object.keys(g.attributes)) {
    if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
      g.deleteAttribute(attr);
    }
  }
  g.applyMatrix4(matrixWorld);
  if (!g.attributes.normal) {
    g.computeVertexNormals();
  }
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return g;
}

function compactStaticProtoChildren(proto: THREE.Group): void {
  const protectedNodes = new Set<THREE.Object3D>();
  collectProtectedAnimNodes(proto.userData.animalAnim, protectedNodes);

  proto.position.set(0, 0, 0);
  proto.rotation.set(0, 0, 0);
  proto.scale.set(1, 1, 1);
  proto.updateMatrixWorld(true);

  type BucketKey = {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    meshes: THREE.Mesh[];
  };
  const buckets = new Map<string, BucketKey>();
  const matIds = new Map<THREE.Material, number>();
  let nextMatId = 1;

  proto.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry || protectedNodes.has(mesh)) return;
    if (Array.isArray(mesh.material)) return;
    const mat = mesh.material;
    if (!mat) return;
    let mId = matIds.get(mat);
    if (!mId) {
      mId = nextMatId++;
      matIds.set(mat, mId);
    }
    const key = `${mId}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        renderOrder: mesh.renderOrder,
        meshes: [],
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
  });

  const removedGeos = new Set<THREE.BufferGeometry>();
  let didMerge = false;
  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;
    const geos: THREE.BufferGeometry[] = [];
    for (const m of bucket.meshes) {
      geos.push(normalizeMeshGeometry(m.geometry, m.matrixWorld));
    }
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    proto.add(mergedMesh);
    for (const m of bucket.meshes) {
      m.parent?.remove(m);
      removedGeos.add(m.geometry);
    }
    didMerge = true;
  }

  if (didMerge) {
    const stillUsed = new Set<THREE.BufferGeometry>();
    proto.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.geometry) stillUsed.add(m.geometry);
    });
    for (const g of removedGeos) {
      if (!stillUsed.has(g)) g.dispose();
    }
  }
}

function markCachedGeometryFlags(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.userData.isCachedPartGeometry = true;
    }
  });
}

function clonePartPrototype(proto: THREE.Group): THREE.Group {
  const cloned = proto.clone(true);
  const origAnim = proto.userData.animalAnim as Record<string, unknown> | undefined;
  if (origAnim && typeof origAnim === 'object') {
    const nodeMap = new Map<THREE.Object3D, THREE.Object3D>();
    const stackA: THREE.Object3D[] = [proto];
    const stackB: THREE.Object3D[] = [cloned];
    while (stackA.length > 0) {
      const a = stackA.pop()!;
      const b = stackB.pop()!;
      nodeMap.set(a, b);
      for (let i = a.children.length - 1; i >= 0; i--) {
        stackA.push(a.children[i]);
        stackB.push(b.children[i]);
      }
    }
    const remapped: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(origAnim)) {
      if (v instanceof THREE.Object3D) {
        remapped[k] = nodeMap.get(v) ?? v;
      } else if (Array.isArray(v)) {
        remapped[k] = v.map((item) =>
          item instanceof THREE.Object3D ? nodeMap.get(item) ?? item : item,
        );
      } else {
        remapped[k] = v;
      }
    }
    cloned.userData.animalAnim = remapped;
  }
  markCachedGeometryFlags(cloned);
  return cloned;
}

export function getOrCreateCachedPart(
  partType: PartType,
  mats: MaterialLibrary,
  variant: 'solid' | 'window' | 'door' | undefined,
  style: ExteriorStyleId | undefined,
  factory: () => THREE.Group,
  decorationsKey = '',
): THREE.Group {
  if (cachedMatsIdentity !== mats) {
    disposePartCache();
    cachedMatsIdentity = mats;
  }
  const cacheKey = `${partType}|${variant ?? 'solid'}|${style ?? 'linen'}|${decorationsKey}`;
  let proto = partPrototypeCache.get(cacheKey);
  if (!proto) {
    proto = factory();
    compactStaticProtoChildren(proto);
    markCachedGeometryFlags(proto);
    partPrototypeCache.set(cacheKey, proto);
  }
  return clonePartPrototype(proto);
}

export function getPartCacheSize(): number {
  return partPrototypeCache.size;
}

export function disposePartCache(): void {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  for (const proto of partPrototypeCache.values()) {
    proto.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        disposedGeos.add(mesh.geometry);
        mesh.geometry.dispose();
      }
    });
  }
  partPrototypeCache.clear();
  cachedMatsIdentity = null;
}

/**
 * Disposes only non-cached geometries inside a detached/removed Three.js hierarchy
 * while keeping shared MaterialLibrary materials and cached part prototypes intact.
 */
export function disposeGroupResources(root: THREE.Object3D, disposeMaterials = false): void {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const asAny = obj as THREE.Mesh | THREE.LineSegments;
    const geo = asAny.geometry;
    if (geo && !asAny.userData?.isCachedPartGeometry && !seenGeos.has(geo)) {
      seenGeos.add(geo);
      geo.dispose();
    }
    if (disposeMaterials && asAny.material) {
      const matList = Array.isArray(asAny.material) ? asAny.material : [asAny.material];
      for (const m of matList) {
        if (m && !seenMats.has(m)) {
          seenMats.add(m);
          m.dispose();
        }
      }
    }
  });
}
