import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  AUTOSAVE_PROJECT_ID,
  buildCloudProjectPayload,
  parseCloudProjectRecord,
  parseCloudProjectSummary,
  sanitizeProjectId,
  sanitizeProjectName,
  type CloudProjectRecord,
  type CloudProjectSummary,
} from './cloudPersistence';
import type { ConstructionGameState } from './constructionRules';

const ensuredProfiles = new Set<string>();
const ensuringProfiles = new Map<string, Promise<void>>();
const knownProjectIds = new Map<string, Set<string>>();
const pendingProjectWrites = new Map<string, Promise<unknown>>();

function getKnownSet(uid: string): Set<string> {
  let set = knownProjectIds.get(uid);
  if (!set) {
    set = new Set<string>();
    knownProjectIds.set(uid, set);
  }
  return set;
}

function enqueueProjectWrite<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = pendingProjectWrites.get(key) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  const cleanup = next.then(
    () => {
      if (pendingProjectWrites.get(key) === cleanup) {
        pendingProjectWrites.delete(key);
      }
    },
    () => {
      if (pendingProjectWrites.get(key) === cleanup) {
        pendingProjectWrites.delete(key);
      }
    },
  );
  pendingProjectWrites.set(key, cleanup);
  return next;
}

export function clearCachedUserState(uid?: string): void {
  if (uid) {
    ensuredProfiles.delete(uid);
    knownProjectIds.delete(uid);
  } else {
    ensuredProfiles.clear();
    knownProjectIds.clear();
  }
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (ensuredProfiles.has(user.uid)) return;
  const inflight = ensuringProfiles.get(user.uid);
  if (inflight) return inflight;

  const task = (async () => {
    const path = `users/${user.uid}`;
    const ref = doc(db, 'users', user.uid);
    const displayName = (
      user.displayName?.trim() ||
      user.email?.split('@')[0]?.trim() ||
      'Architect'
    ).slice(0, 80);
    const email = user.email?.trim() ? user.email.trim().slice(0, 160) : undefined;

    let existingSnap;
    try {
      existingSnap = await getDoc(ref);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (!existingSnap.exists()) {
      try {
        await setDoc(ref, {
          uid: user.uid,
          displayName,
          ...(email ? { email } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      const existingData = existingSnap.data() as Record<string, unknown> | undefined;
      const needsSync =
        existingData?.displayName !== displayName ||
        (email !== undefined && existingData?.email !== email);
      if (needsSync) {
        try {
          await updateDoc(ref, {
            displayName,
            ...(email ? { email } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    }
    ensuredProfiles.add(user.uid);
  })();

  ensuringProfiles.set(user.uid, task);
  try {
    await task;
  } finally {
    if (ensuringProfiles.get(user.uid) === task) {
      ensuringProfiles.delete(user.uid);
    }
  }
}

export async function listCloudProjects(uid: string): Promise<CloudProjectSummary[]> {
  const path = `users/${uid}/projects`;
  try {
    const q = query(collection(db, 'users', uid, 'projects'), where('ownerId', '==', uid), limit(25));
    const snap = await getDocs(q);
    const known = getKnownSet(uid);
    const list: CloudProjectSummary[] = [];
    snap.forEach((docSnap) => {
      known.add(docSnap.id);
      const parsed = parseCloudProjectSummary(docSnap.id, docSnap.data() as Record<string, unknown>);
      if (parsed) list.push(parsed);
    });
    list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadCloudProject(
  uid: string,
  projectId: string,
): Promise<CloudProjectRecord | null> {
  const safeId = sanitizeProjectId(projectId);
  const path = `users/${uid}/projects/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'projects', safeId));
    if (!snap.exists()) return null;
    getKnownSet(uid).add(safeId);
    return parseCloudProjectRecord(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProject(
  user: User,
  params: {
    projectId: string;
    name: string;
    state: ConstructionGameState;
    elapsedSeconds: number;
    isAutosave: boolean;
  },
): Promise<CloudProjectSummary> {
  await ensureUserProfile(user);

  const payload = buildCloudProjectPayload({
    id: params.projectId,
    ownerId: user.uid,
    name: params.name,
    state: params.state,
    elapsedSeconds: params.elapsedSeconds,
    isAutosave: params.isAutosave,
  });

  const writeKey = `${user.uid}/${payload.id}`;
  return enqueueProjectWrite(writeKey, async () => {
    const path = `users/${user.uid}/projects/${payload.id}`;
    const ref = doc(db, 'users', user.uid, 'projects', payload.id);
    const known = getKnownSet(user.uid);

    let alreadyExists = known.has(payload.id);
    if (!alreadyExists) {
      try {
        const existingSnap = await getDoc(ref);
        alreadyExists = existingSnap.exists();
        if (alreadyExists) known.add(payload.id);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }

    if (!alreadyExists) {
      try {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        known.add(payload.id);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      try {
        await updateDoc(ref, {
          schemaVersion: payload.schemaVersion,
          name: payload.name,
          selectedStyle: payload.selectedStyle,
          activeStory: payload.activeStory,
          budget: payload.budget,
          elapsedSeconds: payload.elapsedSeconds,
          houseCount: payload.houseCount,
          partsCount: payload.partsCount,
          footprintSqFt: payload.footprintSqFt,
          maxStory: payload.maxStory,
          placements: payload.placements,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        const code = (error as { code?: string })?.code ?? '';
        if (code === 'not-found') {
          known.delete(payload.id);
          try {
            await setDoc(ref, {
              ...payload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            known.add(payload.id);
          } catch (createErr) {
            handleFirestoreError(createErr, OperationType.CREATE, path);
          }
        } else {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    }

    return {
      id: payload.id,
      ownerId: payload.ownerId,
      schemaVersion: payload.schemaVersion,
      name: payload.name,
      selectedStyle: payload.selectedStyle,
      activeStory: payload.activeStory,
      budget: payload.budget,
      houseCount: payload.houseCount,
      partsCount: payload.partsCount,
      footprintSqFt: payload.footprintSqFt,
      maxStory: payload.maxStory,
      isAutosave: payload.isAutosave,
      updatedAtMs: Date.now(),
    };
  });
}

export async function saveAutosaveDraft(
  user: User,
  state: ConstructionGameState,
  elapsedSeconds: number,
): Promise<CloudProjectSummary> {
  return saveCloudProject(user, {
    projectId: AUTOSAVE_PROJECT_ID,
    name: 'Active Cloud Draft',
    state,
    elapsedSeconds,
    isAutosave: true,
  });
}

export async function renameCloudProject(
  uid: string,
  projectId: string,
  newName: string,
): Promise<string> {
  const safeId = sanitizeProjectId(projectId);
  const safeName = sanitizeProjectName(newName);
  const path = `users/${uid}/projects/${safeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'projects', safeId), {
      name: safeName,
      updatedAt: serverTimestamp(),
    });
    return safeName;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudProject(uid: string, projectId: string): Promise<void> {
  const safeId = sanitizeProjectId(projectId);
  const path = `users/${uid}/projects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'projects', safeId));
    getKnownSet(uid).delete(safeId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
