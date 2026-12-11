import { FRAME_EDGE_PARTS, FINISH_EDGE_PARTS } from './catalog';
import {
  GRID_MAX_GX,
  GRID_MAX_GZ,
  GRID_MIN_GX,
  GRID_MIN_GZ,
  MAX_STORY,
  MIN_STORY,
  type SandboxPlacement,
  type StoryLevel,
} from './catalogTypes';
import { getStoryBaseY } from './grid';

export interface EnclosedRoom {
  roomId: string;
  story: StoryLevel;
  bays: Array<{ gx: number; gz: number }>;
  edges: string[];
  hasDoor: boolean;
  hasWindow: boolean;
  centerWorld: { x: number; y: number; z: number };
}

export interface RoomSummary {
  totalRooms: number;
  totalBays: number;
  comfortableRooms: number;
  comfortHappinessBonus: number;
}

const NON_ROOM_WALL_EDGE_PARTS = new Set<string>(['garden_fence']);

function isRoomBoundaryWall(p: SandboxPlacement): boolean {
  if (!p.edgeKey) return false;
  if (NON_ROOM_WALL_EDGE_PARTS.has(p.partType)) return false;
  return FRAME_EDGE_PARTS.has(p.partType) || FINISH_EDGE_PARTS.has(p.partType);
}

function hashRoomId(story: number, sortedEdges: string[]): string {
  let h = 2166136261 ^ story;
  for (const edge of sortedEdges) {
    for (let i = 0; i < edge.length; i++) {
      h ^= edge.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= 44;
    h = Math.imul(h, 16777619);
  }
  return `room_${story}_${(h >>> 0).toString(16)}`;
}

export function detectEnclosedRooms(placements: SandboxPlacement[]): EnclosedRoom[] {
  if (placements.length === 0) return [];

  const minGx = GRID_MIN_GX - 1;
  const maxGx = GRID_MAX_GX + 1;
  const minGz = GRID_MIN_GZ - 1;
  const maxGz = GRID_MAX_GZ + 1;
  const width = maxGx - minGx + 1;
  const height = maxGz - minGz + 1;
  const totalCells = width * height;

  const rooms: EnclosedRoom[] = [];

  for (let story = MIN_STORY; story <= MAX_STORY; story++) {
    const wallEdges = new Set<string>();
    const doorEdges = new Set<string>();
    const windowEdges = new Set<string>();

    for (const p of placements) {
      if (p.story !== story || !p.edgeKey) continue;
      if (!isRoomBoundaryWall(p)) continue;
      wallEdges.add(p.edgeKey);

      if (
        p.partType === 'door_frame' ||
        p.partType === 'door_unit' ||
        p.partType === 'arch_opening' ||
        p.partType === 'garage_door' ||
        p.variant === 'door'
      ) {
        doorEdges.add(p.edgeKey);
      }
      if (
        p.partType === 'window_frame' ||
        p.partType === 'window_unit' ||
        p.variant === 'window'
      ) {
        windowEdges.add(p.edgeKey);
      }
    }

    if (wallEdges.size < 4) continue;

    const outside = new Uint8Array(totalCells);
    const queue = new Int32Array(totalCells);
    let qHead = 0;
    let qTail = 0;

    const idxOf = (gx: number, gz: number) => (gz - minGz) * width + (gx - minGx);
    const startIdx = idxOf(minGx, minGz);
    outside[startIdx] = 1;
    queue[qTail++] = startIdx;

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const gx = (idx % width) + minGx;
      const gz = Math.floor(idx / width) + minGz;

      // North -> (gx, gz - 1), crosses H:gx:gz
      if (gz > minGz && !wallEdges.has(`H:${gx}:${gz}`)) {
        const nIdx = idx - width;
        if (!outside[nIdx]) {
          outside[nIdx] = 1;
          queue[qTail++] = nIdx;
        }
      }
      // South -> (gx, gz + 1), crosses H:gx:(gz + 1)
      if (gz < maxGz && !wallEdges.has(`H:${gx}:${gz + 1}`)) {
        const sIdx = idx + width;
        if (!outside[sIdx]) {
          outside[sIdx] = 1;
          queue[qTail++] = sIdx;
        }
      }
      // West -> (gx - 1, gz), crosses V:gx:gz
      if (gx > minGx && !wallEdges.has(`V:${gx}:${gz}`)) {
        const wIdx = idx - 1;
        if (!outside[wIdx]) {
          outside[wIdx] = 1;
          queue[qTail++] = wIdx;
        }
      }
      // East -> (gx + 1, gz), crosses V:(gx + 1):gz
      if (gx < maxGx && !wallEdges.has(`V:${gx + 1}:${gz}`)) {
        const eIdx = idx + 1;
        if (!outside[eIdx]) {
          outside[eIdx] = 1;
          queue[qTail++] = eIdx;
        }
      }
    }

    const visited = new Uint8Array(totalCells);
    for (let gz = GRID_MIN_GZ; gz <= GRID_MAX_GZ; gz++) {
      for (let gx = GRID_MIN_GX; gx <= GRID_MAX_GX; gx++) {
        const seedIdx = idxOf(gx, gz);
        if (outside[seedIdx] || visited[seedIdx]) continue;

        const bays: Array<{ gx: number; gz: number }> = [];
        const roomEdgeSet = new Set<string>();
        let hasDoor = false;
        let hasWindow = false;
        let sumX = 0;
        let sumZ = 0;

        let rHead = 0;
        let rTail = 0;
        visited[seedIdx] = 1;
        queue[rTail++] = seedIdx;

        while (rHead < rTail) {
          const curIdx = queue[rHead++];
          const cgx = (curIdx % width) + minGx;
          const cgz = Math.floor(curIdx / width) + minGz;
          bays.push({ gx: cgx, gz: cgz });
          sumX += (cgx - 1.5) * 2;
          sumZ += (cgz - 1) * 2;

          const northEdge = `H:${cgx}:${cgz}`;
          const southEdge = `H:${cgx}:${cgz + 1}`;
          const westEdge = `V:${cgx}:${cgz}`;
          const eastEdge = `V:${cgx + 1}:${cgz}`;

          if (wallEdges.has(northEdge)) {
            roomEdgeSet.add(northEdge);
            if (doorEdges.has(northEdge)) hasDoor = true;
            if (windowEdges.has(northEdge)) hasWindow = true;
          } else if (cgz > minGz) {
            const nIdx = curIdx - width;
            if (!outside[nIdx] && !visited[nIdx]) {
              visited[nIdx] = 1;
              queue[rTail++] = nIdx;
            }
          }

          if (wallEdges.has(southEdge)) {
            roomEdgeSet.add(southEdge);
            if (doorEdges.has(southEdge)) hasDoor = true;
            if (windowEdges.has(southEdge)) hasWindow = true;
          } else if (cgz < maxGz) {
            const sIdx = curIdx + width;
            if (!outside[sIdx] && !visited[sIdx]) {
              visited[sIdx] = 1;
              queue[rTail++] = sIdx;
            }
          }

          if (wallEdges.has(westEdge)) {
            roomEdgeSet.add(westEdge);
            if (doorEdges.has(westEdge)) hasDoor = true;
            if (windowEdges.has(westEdge)) hasWindow = true;
          } else if (cgx > minGx) {
            const wIdx = curIdx - 1;
            if (!outside[wIdx] && !visited[wIdx]) {
              visited[wIdx] = 1;
              queue[rTail++] = wIdx;
            }
          }

          if (wallEdges.has(eastEdge)) {
            roomEdgeSet.add(eastEdge);
            if (doorEdges.has(eastEdge)) hasDoor = true;
            if (windowEdges.has(eastEdge)) hasWindow = true;
          } else if (cgx < maxGx) {
            const eIdx = curIdx + 1;
            if (!outside[eIdx] && !visited[eIdx]) {
              visited[eIdx] = 1;
              queue[rTail++] = eIdx;
            }
          }
        }

        const edges = Array.from(roomEdgeSet).sort();
        const invCount = 1 / Math.max(1, bays.length);
        rooms.push({
          roomId: hashRoomId(story, edges),
          story,
          bays,
          edges,
          hasDoor,
          hasWindow,
          centerWorld: {
            x: sumX * invCount,
            y: getStoryBaseY(story) + 2.45,
            z: sumZ * invCount,
          },
        });
      }
    }
  }

  return rooms;
}

export function summarizeRooms(rooms: EnclosedRoom[]): RoomSummary {
  let totalBays = 0;
  let comfortableRooms = 0;
  for (const room of rooms) {
    totalBays += room.bays.length;
    if (room.hasDoor && room.hasWindow) {
      comfortableRooms++;
    }
  }
  // +2 happiness per enclosed room with both window light & door access, capped at +6
  const comfortHappinessBonus = Math.min(6, comfortableRooms * 2);
  return {
    totalRooms: rooms.length,
    totalBays,
    comfortableRooms,
    comfortHappinessBonus,
  };
}
