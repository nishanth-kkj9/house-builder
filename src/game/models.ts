import * as THREE from 'three';
import { serializeDecorationsKey, type PlacementDecorations } from './adjacency';
import type { ExteriorStyleId, PartType } from './constructionRules';
import { buildAnimalPart } from './parts/animals';
import {
  disposeGroupResources,
  disposePartCache,
  getOrCreateCachedPart,
  getPartCacheSize,
} from './parts/cache';
import { buildCivicPart } from './parts/civic';
import { buildAmbientCitizen, buildJobsiteProps } from './parts/environment';
import { buildFinishPart } from './parts/finish';
import { buildInteriorPart } from './parts/interior';
import {
  createMaterialLibrary,
  enableShadows,
  type MaterialLibrary,
} from './parts/materials';
import { buildNaturePart } from './parts/nature';
import { buildGableWallMesh, buildStructurePart } from './parts/structure';
import { buildTechPart } from './parts/tech';

export {
  buildAmbientCitizen,
  buildGableWallMesh,
  buildJobsiteProps,
  createMaterialLibrary,
  disposeGroupResources,
  disposePartCache,
  getPartCacheSize,
  type MaterialLibrary,
};

/**
 * Creates a realistic composite 3-12 part 3D model for any construction component,
 * sharing cached BufferGeometries across repeat placements of the same (partType, variant, style, decorations).
 */
export function buildConstructionPartMesh(
  partType: PartType,
  mats: MaterialLibrary,
  variant?: 'solid' | 'window' | 'door',
  style?: ExteriorStyleId,
  decorations?: PlacementDecorations,
): THREE.Group {
  const decKey = decorations ? serializeDecorationsKey(decorations) : '';
  return getOrCreateCachedPart(
    partType,
    mats,
    variant,
    style,
    () => {
      const group = new THREE.Group();
      group.name = `part_${partType}`;
      const built =
        buildStructurePart(partType, mats, variant, style, group, decorations) ||
        buildFinishPart(partType, mats, style, group, decorations) ||
        buildInteriorPart(partType, mats, style, group) ||
        buildTechPart(partType, mats, style, group) ||
        buildNaturePart(partType, mats, style, group) ||
        buildAnimalPart(partType, mats, style, group) ||
        buildCivicPart(partType, mats, style, group, decorations);
      if (built) {
        enableShadows(group, true, true);
      }
      return group;
    },
    decKey,
  );
}
