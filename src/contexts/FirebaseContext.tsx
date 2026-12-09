import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import {
  CloudStudioProjectInput,
  CloudYouTubeDraftInput,
  StudioProjectKind,
  sanitizeStudioProjectForCloud,
  sanitizeYouTubeDraftForCloud,
  clearLocalStudioData,
} from '../utils/cloudSyncUtils';

export interface CloudProjectRecord {
  id: string;
  ownerId: string;
  kind: StudioProjectKind;
  title: string;
  summary: string;
  templateId?: string;
  tags: string[];
  payload: Record<string, unknown>;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CloudYouTubeDraftRecord {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  tags: string[];
  categoryId: string;
  privacyStatus: 'private' | 'unlisted' | 'public';
  createdAtMs: number;
  updatedAtMs: number;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  cloudProjects: CloudProjectRecord[];
  youtubeDrafts: CloudYouTubeDraftRecord[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshCloudLibrary: () => Promise<void>;
  saveProjectToCloud: (input: Omit<CloudStudioProjectInput, 'ownerId'>) => Promise<CloudProjectRecord | null>;
  deleteProjectFromCloud: (projectId: string) => Promise<void>;
  saveYouTubeDraftToCloud: (input: Omit<CloudYouTubeDraftInput, 'ownerId'>) => Promise<CloudYouTubeDraftRecord | null>;
  deleteYouTubeDraftFromCloud: (draftId: string) => Promise<void>;
  deleteAllMyData: (scope: 'local' | 'cloud' | 'all') => Promise<{ localRemoved: number; cloudRemoved: number }>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function toEpochMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  return Date.now();
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [cloudProjects, setCloudProjects] = useState<CloudProjectRecord[]>([]);
  const [youtubeDrafts, setYoutubeDrafts] = useState<CloudYouTubeDraftRecord[]>([]);

  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    const profilePath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      const displayName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Creator').slice(0, 100);
      const email = (firebaseUser.email || 'creator@memeforge.app').slice(0, 254);
      const photoURL = (firebaseUser.photoURL || '').slice(0, 512);

      if (!snap.exists()) {
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          displayName,
          email,
          ...(photoURL ? { photoURL } : {}),
          activePlan: 'free',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }, []);

  const fetchUserCloudData = useCallback(async (uid: string) => {
    setIsSyncing(true);
    const projectsPath = `users/${uid}/projects`;
    const draftsPath = `users/${uid}/youtubeDrafts`;
    try {
      // Use single-field where('ownerId', '==', uid) without orderBy to avoid requiring a composite index,
      // then sort client-side by updatedAtMs descending.
      const projectsQuery = query(
        collection(db, projectsPath),
        where('ownerId', '==', uid),
        limit(50)
      );
      const draftsQuery = query(
        collection(db, draftsPath),
        where('ownerId', '==', uid),
        limit(30)
      );

      const [projSnap, draftSnap] = await Promise.all([
        getDocs(projectsQuery),
        getDocs(draftsQuery),
      ]);

      const loadedProjects: CloudProjectRecord[] = projSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            kind: (data.kind === 'animation' || data.kind === 'cinema' ? data.kind : 'meme') as StudioProjectKind,
            title: String(data.title || 'Untitled Project'),
            summary: String(data.summary || ''),
            templateId: typeof data.templateId === 'string' ? data.templateId : undefined,
            tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
            payload: typeof data.payload === 'object' && data.payload ? (data.payload as Record<string, unknown>) : {},
            createdAtMs: toEpochMs(data.createdAt),
            updatedAtMs: toEpochMs(data.updatedAt),
          };
        })
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);

      const loadedDrafts: CloudYouTubeDraftRecord[] = draftSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            title: String(data.title || 'Untitled Draft'),
            description: String(data.description || ''),
            tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
            categoryId: String(data.categoryId || '23'),
            privacyStatus:
              data.privacyStatus === 'public' || data.privacyStatus === 'unlisted'
                ? data.privacyStatus
                : 'private',
            createdAtMs: toEpochMs(data.createdAt),
            updatedAtMs: toEpochMs(data.updatedAt),
          };
        })
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);

      setCloudProjects(loadedProjects);
      setYoutubeDrafts(loadedDrafts);
      setLastSyncedAt(Date.now());
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, projectsPath);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          setAuthError(null);
          await ensureUserProfile(nextUser);
          await fetchUserCloudData(nextUser.uid);
        } catch (err) {
          console.error('Initial cloud sync failed:', err);
          setAuthError('Unable to sync cloud projects right now. Local offline storage remains active.');
        }
      } else {
        setCloudProjects([]);
        setYoutubeDrafts([]);
        setLastSyncedAt(null);
      }
    });
    return unsubscribe;
  }, [ensureUserProfile, fetchUserCloudData]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string; message?: string };
      const code = typeof firebaseErr?.code === 'string' ? firebaseErr.code : '';
      const msg =
        code === 'auth/popup-closed-by-user'
          ? 'Sign-in cancelled.'
          : code === 'auth/popup-blocked'
          ? 'Pop-up blocked by browser. Allow pop-ups for this site and try again.'
          : code === 'auth/unauthorized-domain'
          ? 'This preview domain is not yet authorized for Firebase Auth.'
          : code === 'auth/internal-error'
          ? 'Google sign-in popup could not complete inside this browser context. Try opening the app in a new tab or allowing third-party pop-ups.'
          : (err instanceof Error ? err.message : 'Google sign-in failed.');
      setAuthError(msg);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshCloudLibrary = useCallback(async () => {
    if (!authReady || !user) return;
    await fetchUserCloudData(user.uid);
  }, [authReady, user, fetchUserCloudData]);

  const saveProjectToCloud = useCallback(
    async (input: Omit<CloudStudioProjectInput, 'ownerId'>): Promise<CloudProjectRecord | null> => {
      if (!authReady || !user) return null;
      await ensureUserProfile(user);
      const sanitized = sanitizeStudioProjectForCloud({ ...input, ownerId: user.uid });
      const path = `users/${user.uid}/projects/${sanitized.id}`;
      setIsSyncing(true);
      try {
        const ref = doc(db, 'users', user.uid, 'projects', sanitized.id);
        const existingSnap = await getDoc(ref);
        const nowTs = serverTimestamp();

        if (existingSnap.exists()) {
          await setDoc(
            ref,
            {
              ...sanitized,
              createdAt: existingSnap.data().createdAt || nowTs,
              updatedAt: nowTs,
            }
          );
        } else {
          await setDoc(ref, {
            ...sanitized,
            createdAt: nowTs,
            updatedAt: nowTs,
          });
        }

        const record: CloudProjectRecord = {
          ...sanitized,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        };
        setCloudProjects((prev) => [record, ...prev.filter((p) => p.id !== record.id)]);
        setLastSyncedAt(Date.now());
        return record;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setIsSyncing(false);
      }
    },
    [authReady, user, ensureUserProfile]
  );

  const deleteProjectFromCloud = useCallback(
    async (projectId: string) => {
      if (!authReady || !user) return;
      const path = `users/${user.uid}/projects/${projectId}`;
      setIsSyncing(true);
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'projects', projectId));
        setCloudProjects((prev) => prev.filter((p) => p.id !== projectId));
        setLastSyncedAt(Date.now());
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      } finally {
        setIsSyncing(false);
      }
    },
    [authReady, user]
  );

  const saveYouTubeDraftToCloud = useCallback(
    async (input: Omit<CloudYouTubeDraftInput, 'ownerId'>): Promise<CloudYouTubeDraftRecord | null> => {
      if (!authReady || !user) return null;
      await ensureUserProfile(user);
      const sanitized = sanitizeYouTubeDraftForCloud({ ...input, ownerId: user.uid });
      const path = `users/${user.uid}/youtubeDrafts/${sanitized.id}`;
      setIsSyncing(true);
      try {
        const ref = doc(db, 'users', user.uid, 'youtubeDrafts', sanitized.id);
        const existingSnap = await getDoc(ref);
        const nowTs = serverTimestamp();

        await setDoc(ref, {
          ...sanitized,
          createdAt: existingSnap.exists() ? existingSnap.data().createdAt || nowTs : nowTs,
          updatedAt: nowTs,
        });

        const record: CloudYouTubeDraftRecord = {
          ...sanitized,
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        };
        setYoutubeDrafts((prev) => [record, ...prev.filter((d) => d.id !== record.id)]);
        setLastSyncedAt(Date.now());
        return record;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setIsSyncing(false);
      }
    },
    [authReady, user, ensureUserProfile]
  );

  const deleteYouTubeDraftFromCloud = useCallback(
    async (draftId: string) => {
      if (!authReady || !user) return;
      const path = `users/${user.uid}/youtubeDrafts/${draftId}`;
      setIsSyncing(true);
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'youtubeDrafts', draftId));
        setYoutubeDrafts((prev) => prev.filter((d) => d.id !== draftId));
        setLastSyncedAt(Date.now());
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      } finally {
        setIsSyncing(false);
      }
    },
    [authReady, user]
  );

  const deleteAllMyData = useCallback(
    async (scope: 'local' | 'cloud' | 'all') => {
      let localRemoved = 0;
      let cloudRemoved = 0;

      if (scope === 'local' || scope === 'all') {
        localRemoved = clearLocalStudioData(window.localStorage);
      }

      if ((scope === 'cloud' || scope === 'all') && authReady && user) {
        const uid = user.uid;
        const basePath = `users/${uid}`;
        setIsSyncing(true);
        try {
          const { deleteAllUserCloudDocuments } = await import('../utils/cloudDeletionEngine');
          const summary = await deleteAllUserCloudDocuments(
            {
              listPageIds: async (collectionName, pageSize) => {
                const subPath = `users/${uid}/${collectionName}`;
                const pageQuery = query(
                  collection(db, subPath),
                  where('ownerId', '==', uid),
                  limit(pageSize)
                );
                const snap = await getDocs(pageQuery);
                return snap.docs.map((d) => d.id);
              },
              deleteBatchIds: async (collectionName, ids) => {
                const batch = writeBatch(db);
                for (const id of ids) {
                  batch.delete(doc(db, 'users', uid, collectionName, id));
                }
                await batch.commit();
              },
              deleteUserProfile: async () => {
                await deleteDoc(doc(db, 'users', uid));
              },
            },
            { pageSize: 100, maxBatchSize: 400, maxRetries: 2, retryDelayMs: 200 }
          );
          cloudRemoved = summary.totalDeleted;
          setCloudProjects([]);
          setYoutubeDrafts([]);
          setLastSyncedAt(null);
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, basePath);
        } finally {
          setIsSyncing(false);
        }
      }

      return { localRemoved, cloudRemoved };
    },
    [authReady, user]
  );

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        authError,
        isSyncing,
        lastSyncedAt,
        cloudProjects,
        youtubeDrafts,
        signInWithGoogle,
        signOutUser,
        refreshCloudLibrary,
        saveProjectToCloud,
        deleteProjectFromCloud,
        saveYouTubeDraftToCloud,
        deleteYouTubeDraftFromCloud,
        deleteAllMyData,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
